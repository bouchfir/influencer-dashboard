from rest_framework import serializers
from .models import User, Influencer, Publication, Sponsor, Campaign

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role', 'password']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user

class PublicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Publication
        fields = '__all__'

class InfluencerSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    publications = PublicationSerializer(many=True, read_only=True)
    
    class Meta:
        model = Influencer
        fields = ['id', 'user', 'username', 'name', 'niche', 'platform_link', 'followers', 'engagement', 'publications']
        read_only_fields = ['user']

class SponsorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sponsor
        fields = '__all__'

class CampaignSerializer(serializers.ModelSerializer):
    class Meta:
        model = Campaign
        fields = '__all__'
