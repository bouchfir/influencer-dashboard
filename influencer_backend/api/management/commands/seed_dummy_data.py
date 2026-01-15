import random
from datetime import date, timedelta
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from api.models import Influencer, Publication, Sponsor, Campaign

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds database with rich dummy data for demo purposes'

    def handle(self, *args, **options):
        self.stdout.write('Seeding data...')
        
        # Niches and Platforms
        nichs = ['Fashion', 'Tech', 'Food', 'Travel', 'Fitness', 'Gaming', 'Lifestyle', 'Beauty']
        platforms = ['Instagram', 'TikTok', 'YouTube', 'Twitter']
        
        # 1. Create Sponsors
        sponsors_list = [
            {'name': 'Adidas', 'sector': 'Sportswear'},
            {'name': 'Sony', 'sector': 'Electronics'},
            {'name': 'Coca-Cola', 'sector': 'Beverage'},
            {'name': 'Airbnb', 'sector': 'Travel'},
            {'name': 'Sephora', 'sector': 'Beauty'},
            {'name': 'Tesla', 'sector': 'Automotive'},
            {'name': 'Adobe', 'sector': 'Software'},
            {'name': 'Zara', 'sector': 'Fashion'}
        ]
        
        for s_data in sponsors_list:
            Sponsor.objects.get_or_create(
                name=s_data['name'],
                defaults={'sector': s_data['sector'], 'contact': f"contact@{s_data['name'].lower()}.com"}
            )
        self.stdout.write(f"  Added {len(sponsors_list)} Sponsors")

        # 2. Create Campaigns
        campaign_titles = [
            'Summer Vibes 2024', 'Tech Revolution Launch', 'Healthy Living Promo', 
            'Global Travel Challenge', 'NextGen Gaming Cup', 'Beauty for All', 
            'Sustainable Fashion Week', 'Zero Sugar Push'
        ]
        
        for i, title in enumerate(campaign_titles):
            brand = sponsors_list[i % len(sponsors_list)]['name']
            status = random.choice(['Active', 'Planned', 'Completed', 'Active'])
            budget = random.randint(5000, 150000)
            
            Campaign.objects.get_or_create(
                name=title,
                defaults={
                    'brand': brand,
                    'budget': budget,
                    'status': status,
                    'start_date': date.today() - timedelta(days=random.randint(0, 60)),
                    'end_date': date.today() + timedelta(days=random.randint(10, 90))
                }
            )
        self.stdout.write(f"  Added {len(campaign_titles)} Campaigns")

        # 3. Create Influencers
        influencer_names = [
            ('Alex Rivera', 'alexr'), ('Jessica Chen', 'jessc'), ('Marcus Johnson', 'marcusj'),
            ('Sophie Al-Fayed', 'sophiea'), ('David Kim', 'davidk'), ('Emma Watson-Clone', 'emmawc'),
            ('Ryan Reynolds-ish', 'ryanr'), ('Nina Dobrev-Fan', 'ninad'), ('PewDiePie 2', 'pewds2'),
            ('Cooking Mama', 'cookm'), ('Travel Tom', 'travelt'), ('Fit Fiona', 'fitf')
        ]

        for name, handle in influencer_names:
            # Create User
            user, created = User.objects.get_or_create(
                username=handle,
                defaults={
                    'email': f"{handle}@example.com",
                    'role': 'influenceur'
                }
            )
            if created:
                user.set_password('123')
                user.save()

            # Create Profile
            niche = random.choice(nichs)
            platform = random.choice(platforms)
            followers = random.randint(10000, 2000000)
            engagement = round(random.uniform(1.5, 12.0), 2)
            
            inf, _ = Influencer.objects.get_or_create(
                user=user,
                defaults={
                    'name': name,
                    'niche': niche,
                    'platform_link': f"https://{platform.lower()}.com/{handle}",
                    'followers': followers,
                    'engagement': engagement
                }
            )

            # 4. Create Publications for this Influencer
            if inf:
                num_pubs = random.randint(3, 8)
                pub_types = ['Post', 'Story', 'Reel', 'Video', 'Thread']
                
                for _ in range(num_pubs):
                    p_date = date.today() - timedelta(days=random.randint(1, 100))
                    p_plat = random.choice(platforms)
                    
                    Publication.objects.create(
                        influencer=inf,
                        platform=p_plat,
                        type=random.choice(pub_types),
                        date=p_date,
                        engagement=random.randint(500, int(followers * 0.1))
                    )
        
        self.stdout.write(self.style.SUCCESS(f"Successfully seeded database with {len(influencer_names)} influencers and their content"))
