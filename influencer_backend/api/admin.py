from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Influencer, Publication, Sponsor, Campaign

class InfluencerAdmin(admin.ModelAdmin):
    list_display = ('name', 'niche', 'followers', 'engagement')
    list_filter = ('niche',)
    search_fields = ('name', 'user__username')

class CampaignAdmin(admin.ModelAdmin):
    list_display = ('name', 'brand', 'budget', 'status', 'start_date')
    list_filter = ('status',)
    search_fields = ('name', 'brand')

admin.site.register(User, UserAdmin)
admin.site.register(Influencer, InfluencerAdmin)
admin.site.register(Publication)
admin.site.register(Sponsor)
admin.site.register(Campaign, CampaignAdmin)
