from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Product, Order, OrderItem, Review, Category, ProductVariant, ExtraOption
from django.db.models import Avg, Count


class ExtraOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExtraOption
        fields = ['id', 'name', 'price_delta', 'is_active']


class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = ['id', 'name', 'price_delta', 'is_active']


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'is_active']


class ProductSerializer(serializers.ModelSerializer):
    average_rating = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()
    category = CategorySerializer(read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    extras = ExtraOptionSerializer(many=True, read_only=True)
    class Meta:
        model = Product
        fields = ['id', 'name', 'description', 'price', 'image', 'image_url', 'is_active', 'category', 'variants', 'extras', 'average_rating', 'reviews_count']

    def get_average_rating(self, obj):
        agg = obj.reviews.aggregate(avg=Avg('rating'))
        return round(agg['avg'], 1) if agg['avg'] is not None else 0.0

    def get_reviews_count(self, obj):
        return obj.reviews.aggregate(c=Count('id'))['c'] or 0

    def get_image(self, obj):
        # Return absolute URL when possible so the frontend can load from the backend domain
        try:
            if not obj.image:
                return None
            url = obj.image.url
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(url)
            return url
        except Exception:
            return None


class OrderItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(source='product', queryset=Product.objects.all(), write_only=True)
    variant_id = serializers.PrimaryKeyRelatedField(source='variant', queryset=ProductVariant.objects.all(), write_only=True, required=False, allow_null=True)
    extras_ids = serializers.PrimaryKeyRelatedField(source='extras', queryset=ExtraOption.objects.all(), many=True, write_only=True, required=False)

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_id', 'variant_id', 'extras_ids', 'unit_price', 'quantity', 'line_total']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)

    class Meta:
        model = Order
        fields = [
            'id', 'created_at',
            'customer_name', 'customer_email', 'phone',
            'delivery_method', 'address_line1', 'address_line2', 'city', 'postal_code', 'scheduled_time', 'notes',
            'total', 'items', 'payment_status', 'stripe_payment_intent_id'
        ]

    def create(self, validated_data):
        items_data = validated_data.pop('items', [])
        order = Order.objects.create(**validated_data)
        total = 0
        for item in items_data:
            product = item.get('product')
            variant = item.get('variant')
            extras_list = item.get('extras', [])
            quantity = int(item.get('quantity', 1))

            base_price = product.price
            variant_delta = variant.price_delta if variant else 0
            extras_total = sum([e.price_delta for e in extras_list]) if extras_list else 0
            unit_price = base_price + variant_delta + extras_total
            line_total = unit_price * quantity

            oi = OrderItem.objects.create(
                order=order,
                product=product,
                variant=variant,
                unit_price=unit_price,
                quantity=quantity,
                line_total=line_total,
            )
            if extras_list:
                oi.extras.set(extras_list)
            total += line_total
        order.total = total
        order.save()
        return order


class ReviewSerializer(serializers.ModelSerializer):
    product_id = serializers.PrimaryKeyRelatedField(source='product', queryset=Product.objects.all(), write_only=True)

    class Meta:
        model = Review
        fields = ['id', 'product', 'product_id', 'rating', 'comment', 'customer_name', 'created_at']
        read_only_fields = ['id', 'product', 'created_at']


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'is_staff']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    phone = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'phone']

    def create(self, validated_data):
        username = validated_data.get('username')
        phone = validated_data.get('phone', '')
        if not username and phone:
            # Normalize phone digits only if used as username
            import re
            username = re.sub(r"[^0-9]", "", phone)
        if not username:
            raise serializers.ValidationError({"username": "Username or phone is required"})

        user = User.objects.create_user(
            username=username,
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        return user