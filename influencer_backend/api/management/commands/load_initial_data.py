import json
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from api.models import Influencer, Publication, Sponsor, Campaign
from pathlib import Path

User = get_user_model()

class Command(BaseCommand):
    help = 'Load initial data from JSON files'

    def handle(self, *args, **options):
        base_path = Path('..') / 'assets' / 'data'
        
        # Load Users
        self.stdout.write('Loading Users...')
        try:
            with open(base_path / 'users.json') as f:
                users_data = json.load(f)
                for item in users_data:
                    role = item.get('role', 'influenceur')
                    if role == 'manager': role = 'admin' # map legacy role
                    if role == 'user': role = 'influenceur'

                    if not User.objects.filter(username=item['username']).exists():
                        User.objects.create_user(
                            username=item['username'],
                            password=item['password'], # In dev only!
                            email=f"{item['username']}@example.com",
                            role=role
                        )
                    self.stdout.write(f"  Created user: {item['username']}")
        except FileNotFoundError:
            self.stdout.write(self.style.WARNING("  users.json not found"))

        # Load Influencers
        self.stdout.write('Loading Influencers...')
        try:
            with open(base_path / 'influencers.json') as f:
                inf_data = json.load(f)
                for item in inf_data:
                    # Try to link to a user, else create one
                    username = item['name'].lower().replace(' ', '')
                    user, created = User.objects.get_or_create(
                        username=username,
                        defaults={
                            'email': f"{username}@example.com",
                            'role': 'influenceur'
                        }
                    )
                    if created:
                        user.set_password('123')
                        user.save()
                        self.stdout.write(f"  Created new user for influencer: {username}")

                    if not Influencer.objects.filter(name=item['name']).exists():
                        Influencer.objects.create(
                            user=user,
                            name=item['name'],
                            niche=item['niche'],
                            followers=item['followers'],
                            platform_link=f"https://{item['platform']}.com/{username}"
                        )
                        self.stdout.write(f"  Created influencer: {item['name']}")
        except FileNotFoundError:
            self.stdout.write(self.style.WARNING("  influencers.json not found"))

        # Load Campaigns
        self.stdout.write('Loading Campaigns...')
        try:
            with open(base_path / 'campaigns.json') as f:
                camp_data = json.load(f)
                for item in camp_data:
                    Campaign.objects.get_or_create(
                        name=item['name'],
                        defaults={
                            'brand': item['brand'],
                            'budget': item['budget'],
                            'status': item['status']
                        }
                    )
        except Exception as e:
            self.stdout.write(self.style.WARNING(f"  Error loading campaigns: {e}"))
            
        # Load Sponsors
        self.stdout.write('Loading Sponsors...')
        try:
            with open(base_path / 'sponsors.json') as f:
                spons_data = json.load(f)
                for item in spons_data:
                    Sponsor.objects.get_or_create(
                        name=item['name'],
                        defaults={
                            'sector': item['sector'],
                            'contact': item['contact']
                        }
                    )
        except FileNotFoundError:
            self.stdout.write(self.style.WARNING("  sponsors.json not found"))

        self.stdout.write(self.style.SUCCESS("Data import complete"))
