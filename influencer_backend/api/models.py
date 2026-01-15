from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils.translation import gettext_lazy as _

class User(AbstractUser):
    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('influenceur', 'Influencer'),
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='influenceur')

    def __str__(self):
        return self.username

class Influencer(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    name = models.CharField(max_length=100)
    niche = models.CharField(max_length=50)
    platform_link = models.URLField(max_length=200, blank=True)
    followers = models.IntegerField(default=0)
    engagement = models.FloatField(default=0.0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class Publication(models.Model):
    PLATFORM_CHOICES = (
        ('Instagram', 'Instagram'),
        ('TikTok', 'TikTok'),
        ('YouTube', 'YouTube'),
        ('Twitter', 'Twitter'),
    )
    influencer = models.ForeignKey(Influencer, on_delete=models.CASCADE, related_name='publications')
    platform = models.CharField(max_length=50, choices=PLATFORM_CHOICES)
    type = models.CharField(max_length=50) # e.g., Post, Story, Reel
    date = models.DateField()
    engagement = models.IntegerField(default=0)
    
    def __str__(self):
        return f"{self.platform} - {self.date}"

class Sponsor(models.Model):
    name = models.CharField(max_length=100)
    sector = models.CharField(max_length=100)
    contact = models.EmailField()

    def __str__(self):
        return self.name

class Campaign(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Completed', 'Completed'),
        ('Planned', 'Planned'),
        ('Cancelled', 'Cancelled'),
    )
    name = models.CharField(max_length=100)
    brand = models.CharField(max_length=100)
    budget = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Planned')
    start_date = models.DateField(auto_now_add=True)
    end_date = models.DateField(null=True, blank=True)

    def __str__(self):
        return self.name
