from rest_framework import viewsets, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.conf import settings
from decimal import Decimal
import stripe
from .models import Product, Order, Review, OTPCode, Category
from .serializers import ProductSerializer, OrderSerializer, ReviewSerializer, RegisterSerializer, UserSerializer, CategorySerializer
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from django.utils import timezone
import random
import re


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.filter(is_active=True).order_by('id')
    serializer_class = ProductSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        category = self.request.query_params.get('category')
        if category:
            # Allow category filter by id or slug
            try:
                cid = int(category)
                qs = qs.filter(category_id=cid)
            except (ValueError, TypeError):
                qs = qs.filter(category__slug=category)
        return qs


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.filter(is_active=True).order_by('name')
    serializer_class = CategorySerializer
    http_method_names = ['get', 'post', 'put', 'patch', 'delete']


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all().order_by('-id')
    serializer_class = OrderSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()

        # Verify PaymentIntent status server-side if provided
        intent_id = request.data.get('stripe_payment_intent_id')
        secret_key = getattr(settings, 'STRIPE_SECRET_KEY', '')
        if intent_id and secret_key:
            try:
                stripe.api_key = secret_key
                intent = stripe.PaymentIntent.retrieve(intent_id)
                order.payment_status = intent.get('status', 'pending')
                order.save()
            except Exception:
                # Keep pending if verification fails
                pass

        headers = self.get_success_headers(serializer.data)
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED, headers=headers)


class CreatePaymentIntentView(APIView):
    def post(self, request):
        secret_key = getattr(settings, 'STRIPE_SECRET_KEY', '')
        currency = getattr(settings, 'STRIPE_CURRENCY', 'zar')
        if not secret_key:
            return Response({"error": "Stripe not configured"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        items = request.data.get('items', [])
        if not isinstance(items, list) or not items:
            return Response({"error": "Invalid items"}, status=status.HTTP_400_BAD_REQUEST)

        # Compute totals including variant/extras
        total = Decimal('0')
        for i in items:
            pid = i.get('product_id')
            qty = Decimal(str(int(i.get('quantity', 1))))
            if not isinstance(pid, int):
                continue
            try:
                product = Product.objects.get(id=pid)
            except Product.DoesNotExist:
                continue
            unit = Decimal(str(product.price))
            variant_id = i.get('variant_id')
            if isinstance(variant_id, int):
                from .models import ProductVariant
                try:
                    v = ProductVariant.objects.get(id=variant_id, product_id=pid)
                    unit += Decimal(str(v.price_delta))
                except ProductVariant.DoesNotExist:
                    pass
            extras_ids = i.get('extras_ids') or []
            if isinstance(extras_ids, list):
                from .models import ExtraOption
                for ex_id in extras_ids:
                    if isinstance(ex_id, int):
                        try:
                            ex = ExtraOption.objects.get(id=ex_id)
                            unit += Decimal(str(ex.price_delta))
                        except ExtraOption.DoesNotExist:
                            pass
            total += (unit * qty)

        amount_cents = int((total * Decimal('100')).quantize(Decimal('1')))

        stripe.api_key = secret_key
        try:
            intent = stripe.PaymentIntent.create(
                amount=amount_cents,
                currency=currency,
                automatic_payment_methods={"enabled": True},
            )
            return Response({"clientSecret": intent['client_secret'], "id": intent['id']})
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class StripeConfigView(APIView):
    def get(self, request):
        publishable_key = getattr(settings, 'STRIPE_PUBLISHABLE_KEY', '')
        return Response({"publishableKey": publishable_key})


class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all().order_by('-created_at')
    serializer_class = ReviewSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        product_id = self.request.query_params.get('product_id')
        if product_id:
            try:
                pid = int(product_id)
                qs = qs.filter(product_id=pid)
            except ValueError:
                pass
        return qs


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


def _normalize_phone(phone: str) -> str:
    if not isinstance(phone, str):
        return ''
    # Keep digits only for a simple canonical form
    digits = re.sub(r"[^0-9]", "", phone)
    return digits


class RequestOTPView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        phone_raw = request.data.get('phone') or request.data.get('mobile') or ''
        phone = _normalize_phone(phone_raw)
        if not phone:
            return Response({"error": "Invalid phone"}, status=status.HTTP_400_BAD_REQUEST)

        # Create or ensure a user exists keyed by phone as username
        user, _ = User.objects.get_or_create(username=phone, defaults={"email": ""})

        # Generate new OTP code
        code = f"{random.randint(100000, 999999)}"
        ttl_minutes = 5
        expires_at = timezone.now() + timezone.timedelta(minutes=ttl_minutes)

        OTPCode.objects.create(phone=phone, code=code, expires_at=expires_at)

        response = {"phone": phone, "ttl_minutes": ttl_minutes}
        # In DEBUG mode, return the code to simplify local testing (simulates SMS)
        if getattr(settings, 'DEBUG', False):
            response["debug_code"] = code

        return Response(response, status=status.HTTP_200_OK)


class VerifyOTPView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        phone_raw = request.data.get('phone') or request.data.get('mobile') or ''
        code = request.data.get('code') or ''
        phone = _normalize_phone(phone_raw)

        if not phone or not code or not re.fullmatch(r"\d{6}", str(code)):
            return Response({"error": "Invalid phone or code"}, status=status.HTTP_400_BAD_REQUEST)

        otp_qs = OTPCode.objects.filter(phone=phone, is_used=False).order_by('-created_at')
        if not otp_qs.exists():
            return Response({"error": "No active code"}, status=status.HTTP_400_BAD_REQUEST)

        otp = otp_qs.first()
        if otp.is_expired():
            return Response({"error": "Code expired"}, status=status.HTTP_400_BAD_REQUEST)

        otp.attempts += 1
        if otp.attempts > 5:
            otp.save()
            return Response({"error": "Too many attempts"}, status=status.HTTP_429_TOO_MANY_REQUESTS)

        if str(otp.code) != str(code):
            otp.save()
            return Response({"error": "Invalid code"}, status=status.HTTP_400_BAD_REQUEST)

        # Mark as used and issue tokens
        otp.is_used = True
        otp.save()

        try:
            user = User.objects.get(username=phone)
        except User.DoesNotExist:
            user = User.objects.create_user(username=phone)

        refresh = RefreshToken.for_user(user)
        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh)
        }, status=status.HTTP_200_OK)


class StripeWebhookView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        endpoint_secret = getattr(settings, 'STRIPE_WEBHOOK_SECRET', '')
        if not endpoint_secret:
            return Response({"error": "Webhook not configured"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        sig_header = request.META.get('HTTP_STRIPE_SIGNATURE', '')
        payload = request.body

        try:
            event = stripe.Webhook.construct_event(payload, sig_header, endpoint_secret)
        except ValueError:
            return Response({"error": "Invalid payload"}, status=status.HTTP_400_BAD_REQUEST)
        except stripe.error.SignatureVerificationError:
            return Response({"error": "Invalid signature"}, status=status.HTTP_400_BAD_REQUEST)

        event_type = event.get('type')
        data_object = event.get('data', {}).get('object', {})

        if event_type == 'checkout.session.completed':
            session = data_object
            intent_id = session.get('payment_intent')
            customer = session.get('customer_details') or {}
            name = (customer or {}).get('name') or ''
            email = (customer or {}).get('email') or ''
            address = (customer or {}).get('address') or {}
            amount_total = session.get('amount_total') or 0
            total_dec = Decimal(str(amount_total)) / Decimal('100')

            notes = ''
            # Optionally enrich order notes with Stripe line items when secret key is available
            secret_key = getattr(settings, 'STRIPE_SECRET_KEY', '')
            if secret_key and session.get('id'):
                try:
                    stripe.api_key = secret_key
                    line_items = stripe.checkout.Session.list_line_items(session.get('id'))
                    items_str = []
                    for li in line_items.get('data', []):
                        name_li = li.get('description') or li.get('price', {}).get('nickname') or 'Item'
                        qty_li = li.get('quantity') or 1
                        amount_li = li.get('amount_total') or 0
                        items_str.append(f"{name_li} × {qty_li} (R{(Decimal(str(amount_li))/Decimal('100')).quantize(Decimal('1.00'))})")
                    if items_str:
                        notes = 'Stripe checkout items: ' + '; '.join(items_str)
                except Exception:
                    pass

            order_defaults = {
                'customer_name': name,
                'customer_email': email,
                'address_line1': (address or {}).get('line1', '') if isinstance(address, dict) else '',
                'address_line2': (address or {}).get('line2', '') if isinstance(address, dict) else '',
                'city': (address or {}).get('city', '') if isinstance(address, dict) else '',
                'postal_code': (address or {}).get('postal_code', '') if isinstance(address, dict) else '',
                'total': total_dec,
                'payment_status': 'succeeded',
                'notes': notes,
            }

            if intent_id:
                order, created = Order.objects.get_or_create(
                    stripe_payment_intent_id=intent_id,
                    defaults=order_defaults,
                )
                if not created:
                    # Update existing order with success status and any missing info
                    for k, v in order_defaults.items():
                        if getattr(order, k) in (None, '', 0):
                            setattr(order, k, v)
                    order.payment_status = 'succeeded'
                    order.save()
            else:
                # Create an order without intent id if not available
                Order.objects.create(**order_defaults)

        elif event_type == 'payment_intent.succeeded':
            intent = data_object
            intent_id = intent.get('id')
            amount = intent.get('amount_received') or intent.get('amount') or 0
            total_dec = Decimal(str(amount)) / Decimal('100')
            try:
                order = Order.objects.get(stripe_payment_intent_id=intent_id)
                order.payment_status = 'succeeded'
                if total_dec and (order.total is None or order.total == 0):
                    order.total = total_dec
                order.save()
            except Order.DoesNotExist:
                Order.objects.create(
                    customer_name='',
                    customer_email='',
                    total=total_dec,
                    payment_status='succeeded',
                    stripe_payment_intent_id=intent_id,
                )

        # Acknowledge receipt of the event
        return Response({"received": True})