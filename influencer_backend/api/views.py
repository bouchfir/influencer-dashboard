from rest_framework import viewsets, permissions, status, generics
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import action
from django.db.models import Sum
from .models import User, Influencer, Publication, Sponsor, Campaign
from .serializers import (UserSerializer, InfluencerSerializer, PublicationSerializer, 
                          SponsorSerializer, CampaignSerializer)

class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role == 'admin'

class IsOwnerOrAdmin(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin': return True
        return obj.user == request.user

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = UserSerializer

    def perform_create(self, serializer):
        user = serializer.save()
        # Auto-create influencer profile if role is influenceur
        if user.role == 'influenceur':
            Influencer.objects.create(
                user=user, 
                name=user.username,
                niche=self.request.data.get('niche', ''),
                platform_link=self.request.data.get('platformLink', ''),
                followers=int(self.request.data.get('followers', 0)),
                engagement=float(self.request.data.get('engagement', 0.0))
            )

class UserViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'])
    def me(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

class InfluencerViewSet(viewsets.ModelViewSet):
    queryset = Influencer.objects.all()
    serializer_class = InfluencerSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Admin sees all, Influencer sees self
        if self.request.user.role == 'admin':
            return self.queryset
        if hasattr(self.request.user, 'profile'):
            return self.queryset.filter(user=self.request.user)
        return self.queryset.none()

    @action(detail=False, methods=['get'])
    def stats(self, request):
        # Aggregate stats for admin dashboard
        total_influencers = Influencer.objects.count()
        total_reach = Influencer.objects.aggregate(Sum('followers'))['followers__sum'] or 0
        return Response({
            'total_influencers': total_influencers,
            'total_reach': total_reach
        })

class PublicationViewSet(viewsets.ModelViewSet):
    queryset = Publication.objects.all()
    serializer_class = PublicationSerializer
    permission_classes = [permissions.IsAuthenticated]

class SponsorViewSet(viewsets.ModelViewSet):
    queryset = Sponsor.objects.all()
    serializer_class = SponsorSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminOrReadOnly]

class CampaignViewSet(viewsets.ModelViewSet):
    queryset = Campaign.objects.all()
    serializer_class = CampaignSerializer
    permission_classes = [permissions.IsAuthenticated]
