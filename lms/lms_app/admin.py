# lms_app/admin.py
from django.contrib import admin
from django.db.models import Count
from .models import Personne, Site, Materiel


# ---------- Personne ----------
@admin.register(Personne)
class PersonneAdmin(admin.ModelAdmin):
    list_display = ("matricule", "nom", "email", "cin", "telephone", "materiels_count")
    search_fields = ("matricule", "nom", "email", "cin", "telephone")
    ordering = ("matricule",)
    list_per_page = 50

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.annotate(materiels_count=Count("materiel"))

    @admin.display(description="Matériels", ordering="materiels_count")
    def materiels_count(self, obj):
        return obj.materiels_count


# ---------- Site ----------
@admin.register(Site)
class SiteAdmin(admin.ModelAdmin):
    list_display = ("site_number", "site_name", "adresse", "telephone", "materiels_count")
    search_fields = ("site_number", "site_name", "adresse", "telephone")
    ordering = ("site_number",)
    list_per_page = 50

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.annotate(materiels_count=Count("materiel"))

    @admin.display(description="Matériels", ordering="materiels_count")
    def materiels_count(self, obj):
        return obj.materiels_count


# ---------- Materiel ----------
@admin.register(Materiel)
class MaterielAdmin(admin.ModelAdmin):
    list_display = (
        "serie", "type", "marque", "model",
        "date_achat", "anciennete", "inventaire",
        "personne", "site",
    )
    search_fields = (
        "serie", "marque", "model", "inventaire",
        "personne__matricule", "personne__nom",
        "site__site_number", "site__site_name",
    )
    list_filter = ("type", "marque", "date_achat")
    date_hierarchy = "date_achat"
    readonly_fields = ("anciennete",)
    autocomplete_fields = ("personne", "site")
    ordering = ("-date_achat", "serie")
    list_per_page = 50

    # Optional: export selected rows to CSV from the admin action menu
    actions = ["export_as_csv"]

    def export_as_csv(self, request, queryset):
        import csv
        from django.http import HttpResponse

        response = HttpResponse(content_type="text/csv; charset=utf-8")
        response["Content-Disposition"] = 'attachment; filename="materiels.csv"'
        writer = csv.writer(response)
        writer.writerow([
            "serie", "type", "marque", "model", "date_achat",
            "inventaire", "garantie", "anciennete",
            "personne", "site",
        ])
        for m in queryset.select_related("personne", "site"):
            writer.writerow([
                m.serie, m.type, m.marque, m.model,
                m.date_achat, m.inventaire, m.garantie, m.anciennete,
                (m.personne.matricule if m.personne else ""),
                (m.site.site_number if m.site else ""),
            ])
        return response

    export_as_csv.short_description = "Exporter la sélection en CSV"


# ---------- Admin site branding (no Arabic) ----------
admin.site.site_header = "Asset Manager — Admin"
admin.site.site_title = "Asset Manager"
admin.site.index_title = "Administration"
