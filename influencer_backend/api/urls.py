from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from .views import (RegisterView, UserViewSet, InfluencerViewSet, 
                    PublicationViewSet, SponsorViewSet, CampaignViewSet)

router = DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'influencers', InfluencerViewSet)
router.register(r'publications', PublicationViewSet)
router.register(r'sponsors', SponsorViewSet)
router.register(r'campaigns', CampaignViewSet)

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('', include(router.urls)),
]
