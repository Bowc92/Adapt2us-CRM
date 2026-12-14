"""Authorized, local-only draft proposal; no sending or CRM mutation."""
def draft(context, *, gateway, model, authorize):
    if not callable(authorize) or authorize("crm", "ai.draft") is not True:
        raise PermissionError("Draft capability not approved")
    if not isinstance(context,str) or not 1 <= len(context) <= 16000:
        raise ValueError("Invalid context")
    r = gateway("lemonade",model,[{"role":"user","content":context}])
    if r.get("execution") != "none" or not isinstance(r.get("content"),str):
        raise ValueError("Unexpected response")
    return {"draft":r["content"],"sent":False,"requires_review":True}
