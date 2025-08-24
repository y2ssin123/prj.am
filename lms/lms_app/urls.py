# lms_app/urls.py
from django.urls import path
from . import views

urlpatterns = [
    # صفحات HTML
    path("", views.index, name="index"),
    path("index-db/", views.index_db, name="index_db"),
    path("materiels/", views.materiels_list, name="materiels_list"),

    # صحة
    path("api/health/", views.health, name="health"),

    # --- API JSON لموارد Materiel ---
    # قائمة (GET)
    path("api/materiels/", views.api_materiels_list, name="api_materiels_list"),
    # إنشاء (POST) — استخدم هذا المسار للإنشاء
    path("api/materiels/create/", views.api_materiels_create, name="api_materiels_create"),
    # تفاصيل/تحديث/حذف (GET/PUT/PATCH/DELETE)
    path("api/materiels/<int:pk>/", views.api_materiels_detail, name="api_materiels_detail"),
]
