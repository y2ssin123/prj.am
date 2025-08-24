# lms_app/views.py
import json
from datetime import datetime
from typing import Optional

from django.http import JsonResponse, HttpResponseNotAllowed
from django.shortcuts import render, get_object_or_404
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import ensure_csrf_cookie

from .models import Materiel, Personne, Site, TYPE_CHOICES

# ---------------- Helpers ----------------
VALID_TYPES = {t for t, _ in TYPE_CHOICES}

def bad_request(msg: str, status: int = 400):
    return JsonResponse({"ok": False, "error": msg}, status=status)

def parse_json(request):
    try:
        return json.loads(request.body.decode("utf-8") or "{}")
    except Exception:
        return None

def materiel_to_dict(m: Materiel):
    return {
        "id": m.id,
        "serie": m.serie,
        "type": m.type,
        "type_display": m.get_type_display(),
        "marque": m.marque,
        "model": m.model,
        "date_achat": m.date_achat.isoformat(),
        "inventaire": m.inventaire,
        "garantie": m.garantie or "",
        "anciennete": m.anciennete or "",
        "personne": (
            {"matricule": m.personne.matricule, "nom": m.personne.nom}
            if m.personne else None
        ),
        "site": (
            {"site_number": m.site.site_number, "site_name": m.site.site_name}
            if m.site else None
        ),
    }

def load_personne_by_matricule(matricule: Optional[str]) -> Optional[Personne]:
    if not matricule:
        return None
    return Personne.objects.filter(matricule=matricule).first()

def load_site_by_number(site_number: Optional[str]) -> Optional[Site]:
    if not site_number:
        return None
    return Site.objects.filter(site_number=site_number).first()

# ---------------- Pages ----------------
def index(request):
    """نسخة واجهة تجريبية غير موصولة بقاعدة البيانات (لو لازلت تستعملها)."""
    return render(request, "index.html")

@ensure_csrf_cookie  # يزرع csrftoken في الكوكيز ليستعمله fetch
def index_db(request):
    """
    الصفحة الموصولة بقاعدة البيانات:
    - Matériels: من قاعدة البيانات + API كامل (CRUD)
    - Personnes: قراءة من قاعدة البيانات (عرض فقط)
    - Sites:     قراءة من قاعدة البيانات (عرض فقط)
    """
    items = (Materiel.objects
             .select_related("personne", "site")
             .all().order_by("id"))
    # ✅ إصلاح الترتيب: لا يوجد حقل id في Personne، نرتّب بالـ matricule
    personnes = Personne.objects.all().order_by("matricule")
    # (اختياري) نخلي المواقع مرتبة برقم الموقع لثبات العرض
    sites = Site.objects.all().order_by("site_number")
    return render(request, "index_db.html", {
        "items": items,
        "personnes": personnes,
        "sites": sites,
    })

# صفحة قائمة الماترييل (للمسار /materiels/)
def materiels_list(request):
    items = (Materiel.objects
             .select_related("personne", "site")
             .all().order_by("id"))
    personnes = Personne.objects.all().order_by("matricule")  # ✅ نفس الإصلاح
    sites = Site.objects.all().order_by("site_number")
    return render(request, "index_db.html", {
        "items": items,
        "personnes": personnes,
        "sites": sites,
    })

def health(request):
    return JsonResponse({"ok": True})

# ---------------- API: Materiel ----------------
@require_http_methods(["GET"])
def api_materiels_list(request):
    qs = Materiel.objects.select_related("personne", "site").all().order_by("id")
    return JsonResponse({"items": [materiel_to_dict(m) for m in qs]})

@require_http_methods(["POST"])
def api_materiels_create(request):
    data = parse_json(request)
    if data is None:
        return bad_request("Payload JSON غير صالح")

    # Required
    serie = (data.get("serie") or "").strip()
    type_ = (data.get("type") or "").strip().lower()
    marque = (data.get("marque") or "").strip()
    model = (data.get("model") or "").strip()
    date_achat = (data.get("date_achat") or "").strip()
    inventaire = (data.get("inventaire") or "").strip()

    if not all([serie, type_, marque, model, date_achat, inventaire]):
        return bad_request("حقول مطلوبة مفقودة")

    if type_ not in VALID_TYPES:
        return bad_request("نوع الجهاز غير صالح")

    # Optional
    garantie = (data.get("garantie") or "").strip()
    matricule = (data.get("personne_matricule") or data.get("matricule") or "").strip()
    site_number = (data.get("site_number") or "").strip()

    try:
        d = datetime.fromisoformat(date_achat).date()
    except Exception:
        return bad_request("تاريخ الشراء غير صالح (استعمل YYYY-MM-DD)")

    personne = load_personne_by_matricule(matricule)
    if matricule and not personne:
        return bad_request("Matricule غير موجود")

    site = load_site_by_number(site_number)
    if site_number and not site:
        return bad_request("N° Site غير موجود")

    try:
        m = Materiel.objects.create(
            serie=serie, type=type_, marque=marque, model=model,
            date_achat=d, inventaire=inventaire, garantie=garantie,
            personne=personne, site=site
        )
    except Exception as e:
        return bad_request(f"Erreur création: {e}")

    return JsonResponse({"ok": True, "item": materiel_to_dict(m)}, status=201)

@require_http_methods(["GET", "PUT", "PATCH", "DELETE"])
def api_materiels_detail(request, pk: int):
    m = get_object_or_404(Materiel.objects.select_related("personne", "site"), pk=pk)

    if request.method == "GET":
        return JsonResponse({"item": materiel_to_dict(m)})

    if request.method in ("PUT", "PATCH"):
        data = parse_json(request)
        if data is None:
            return bad_request("Payload JSON غير صالح")

        if "serie" in data:
            val = (data.get("serie") or "").strip()
            if not val:
                return bad_request("Série مطلوبة")
            m.serie = val

        if "type" in data:
            val = (data.get("type") or "").strip().lower()
            if val not in VALID_TYPES:
                return bad_request("نوع الجهاز غير صالح")
            m.type = val

        if "marque" in data:
            m.marque = (data.get("marque") or "").strip()

        if "model" in data:
            m.model = (data.get("model") or "").strip()

        if "date_achat" in data:
            val = (data.get("date_achat") or "").strip()
            try:
                m.date_achat = datetime.fromisoformat(val).date()
            except Exception:
                return bad_request("تاريخ الشراء غير صالح (YYYY-MM-DD)")

        if "inventaire" in data:
            m.inventaire = (data.get("inventaire") or "").strip()

        if "garantie" in data:
            m.garantie = (data.get("garantie") or "").strip()

        # روابط اختيارية
        if "matricule" in data or "personne_matricule" in data:
            matricule = (data.get("personne_matricule") or data.get("matricule") or "").strip()
            m.personne = load_personne_by_matricule(matricule)

        if "site_number" in data:
            site_number = (data.get("site_number") or "").strip()
            m.site = load_site_by_number(site_number)

        m.save()
        return JsonResponse({"ok": True, "item": materiel_to_dict(m)})

    if request.method == "DELETE":
        m.delete()
        return JsonResponse({"ok": True})

    return HttpResponseNotAllowed(["GET", "PUT", "PATCH", "DELETE"])
