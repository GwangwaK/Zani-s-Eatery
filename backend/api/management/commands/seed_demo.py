from django.core.management.base import BaseCommand
from api.models import Product, Category, ProductVariant, ExtraOption


class Command(BaseCommand):
    help = "Seed demo products for development"

    def handle(self, *args, **options):
        # Create categories (Zani's Eatery; no pizzas)
        categories = {
            'meals': Category.objects.get_or_create(slug='meals', defaults={'name': 'Meals'})[0],
            'sides': Category.objects.get_or_create(slug='sides', defaults={'name': 'Sides'})[0],
            'drinks': Category.objects.get_or_create(slug='drinks', defaults={'name': 'Drinks'})[0],
        }

        # Extras
        extra_avocado, _ = ExtraOption.objects.get_or_create(name='Avocado', defaults={'price_delta': 12.00})
        extra_cheese, _ = ExtraOption.objects.get_or_create(name='Cheddar Cheese', defaults={'price_delta': 8.00})
        extra_sauce, _ = ExtraOption.objects.get_or_create(name='Extra Sauce', defaults={'price_delta': 5.00})

        demo_products = [
            {
                'name': 'Beef Burger',
                'description': 'Grilled beef patty, lettuce, tomato, and house sauce.',
                'price': 69.99,
                'image_url': 'https://images.unsplash.com/photo-1550547660-d9450f859349',
                'category': categories['meals'],
                'extras': [extra_cheese, extra_sauce, extra_avocado],
                'variants': [
                    {'name': 'Single', 'price_delta': 0},
                    {'name': 'Double', 'price_delta': 20.00},
                ],
            },
            {
                'name': 'Grilled Chicken Wrap',
                'description': 'Tender chicken, mixed greens, and creamy dressing.',
                'price': 64.50,
                'image_url': 'https://images.unsplash.com/photo-1544025161-31f5f13c54f5',
                'category': categories['meals'],
                'extras': [extra_sauce],
                'variants': [
                    {'name': 'Regular', 'price_delta': 0},
                    {'name': 'Large', 'price_delta': 15.00},
                ],
            },
            {
                'name': 'Chips (Fries)',
                'description': 'Crispy golden fries.',
                'price': 24.00,
                'image_url': 'https://images.unsplash.com/photo-1550317138-10000687a72b',
                'category': categories['sides'],
                'extras': [extra_sauce],
                'variants': [
                    {'name': 'Small', 'price_delta': 0},
                    {'name': 'Large', 'price_delta': 10.00},
                ],
            },
            {
                'name': 'Iced Tea',
                'description': 'Refreshing lemon iced tea.',
                'price': 18.00,
                'image_url': 'https://images.unsplash.com/photo-1510626176961-4b37d6a34ad2',
                'category': categories['drinks'],
                'extras': [],
                'variants': [
                    {'name': 'Regular', 'price_delta': 0},
                    {'name': 'Large', 'price_delta': 6.00},
                ],
            },
        ]

        created = 0
        for data in demo_products:
            obj, was_created = Product.objects.get_or_create(
                name=data['name'],
                defaults={
                    'description': data['description'],
                    'price': data['price'],
                    'image_url': data['image_url'],
                    'category': data['category'],
                },
            )
            # Update category if exists
            if not was_created and obj.category != data['category']:
                obj.category = data['category']
                obj.save()
            # Set extras
            if data.get('extras'):
                obj.extras.set(data['extras'])
            # Create/ensure variants
            for v in data.get('variants', []):
                ProductVariant.objects.get_or_create(product=obj, name=v['name'], defaults={'price_delta': v['price_delta']})
            if was_created:
                created += 1

        self.stdout.write(self.style.SUCCESS(f"Seeded/ensured {created} product(s) with categories, variants, and extras."))