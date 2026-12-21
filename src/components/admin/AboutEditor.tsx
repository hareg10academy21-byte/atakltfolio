"use client";

import { useEffect, useState } from "react";
import MediaUpload from "@/components/admin/MediaUpload";

type AboutData = {
  sectionLabel: string; sectionHeading: string; shortIntroduction: string; biography: string; additionalBiography: string | null;
  professionalTitle: string; education: string; institution: string; location: string; interests: string[]; highlights: string[];
  careerGoals: string | null; personalInterests: string | null; imageUrl: string | null; imagePublicId: string | null; published: boolean;
};
const blank: AboutData = { sectionLabel: "ABOUT ME", sectionHeading: "Get to know me.", shortIntroduction: "", biography: "", additionalBiography: null, professionalTitle: "", education: "", institution: "", location: "", interests: [], highlights: [], careerGoals: null, personalInterests: null, imageUrl: null, imagePublicId: null, published: true };
async function api(url: string, method = "GET", data?: unknown) {
  const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, ...(data === undefined ? {} : { body: JSON.stringify(data) }) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Request failed");
  return result;
}
const lines = (value: string[]) => value.join("\n");
const entries = (value: string) => value.split("\n").map(item => item.trim()).filter(Boolean);

export default function AboutEditor() {
  const [form, setForm] = useState<AboutData>(blank);
  const [saved, setSaved] = useState<AboutData>(blank);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => { void api("/api/admin/about").then(data => { setForm(data); setSaved(data); }).catch(e => setError(e instanceof Error ? e.message : "Could not load About content")).finally(() => setLoading(false)); }, []);
  function set<K extends keyof AboutData>(key: K, value: AboutData[K]) { setForm(current => ({ ...current, [key]: value })); }
  async function save(event: React.FormEvent) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try { const data = { ...form, interests: lines(form.interests), highlights: lines(form.highlights) }; const result = await api("/api/about", "PUT", { ...form, interests: entries(data.interests), highlights: entries(data.highlights), additionalBiography: form.additionalBiography || null, careerGoals: form.careerGoals || null, personalInterests: form.personalInterests || null }); setForm(result); setSaved(result); setNotice("About content saved."); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save About content"); }
    finally { setSaving(false); }
  }
  async function updateImage(url: string | null, publicId: string | null) { const result = await api("/api/about", "PATCH", { url, publicId }); setForm(current => ({ ...current, imageUrl: result.imageUrl, imagePublicId: result.imagePublicId })); setSaved(current => ({ ...current, imageUrl: result.imageUrl, imagePublicId: result.imagePublicId })); }
  if (loading) return <section className="admin-panel" role="status">Loading About content…</section>;
  return <form className="admin-panel about-editor" onSubmit={save}>
    {error && <p className="error" role="alert">{error}</p>}{notice && <p className="success" role="status">{notice}</p>}
    <div className="about-admin-section"><h2>Basic About Information</h2><div className="admin-fields">
      <label>Section label<input required maxLength={100} value={form.sectionLabel} onChange={e => set("sectionLabel", e.target.value)} /></label>
      <label>Section heading<input required maxLength={240} value={form.sectionHeading} onChange={e => set("sectionHeading", e.target.value)} /></label>
      <label className="wide">Short introduction<textarea required maxLength={2000} value={form.shortIntroduction} onChange={e => set("shortIntroduction", e.target.value)} /></label>
      <label className="wide">Main biography<textarea required className="about-long-text" maxLength={20000} value={form.biography} onChange={e => set("biography", e.target.value)} /></label>
      <label className="wide">Additional biography (optional)<textarea maxLength={10000} value={form.additionalBiography ?? ""} onChange={e => set("additionalBiography", e.target.value || null)} /></label>
    </div></div>
    <div className="about-admin-section"><h2>Professional Information</h2><div className="admin-fields">
      <label>Current role or professional title<input required maxLength={240} value={form.professionalTitle} onChange={e => set("professionalTitle", e.target.value)} /></label>
      <label>Education<input required maxLength={240} value={form.education} onChange={e => set("education", e.target.value)} /></label>
      <label>University or institution<input required maxLength={240} value={form.institution} onChange={e => set("institution", e.target.value)} /></label>
      <label>Location<input required maxLength={160} value={form.location} onChange={e => set("location", e.target.value)} /></label>
      <label className="wide">Areas of interest <span className="profile-help">One item per line.</span><textarea value={lines(form.interests)} onChange={e => set("interests", entries(e.target.value))} /></label>
    </div></div>
    <div className="about-admin-section"><h2>Additional Information</h2><div className="admin-fields">
      <label className="wide">Key strengths or highlights <span className="profile-help">One item per line.</span><textarea value={lines(form.highlights)} onChange={e => set("highlights", entries(e.target.value))} /></label>
      <label className="wide">Career goals<textarea maxLength={5000} value={form.careerGoals ?? ""} onChange={e => set("careerGoals", e.target.value || null)} /></label>
      <label className="wide">Personal interests (optional)<textarea maxLength={5000} value={form.personalInterests ?? ""} onChange={e => set("personalInterests", e.target.value || null)} /></label>
    </div></div>
    <div className="about-admin-section"><h2>About Image</h2><p className="profile-help">Optional portrait for the About section. JPG, PNG, or WebP up to 5 MB.</p>
      <MediaUpload folder="portfolio/about" accept="image/jpeg,image/png,image/webp" label="Upload About image" value={form.imageUrl} onUploaded={asset => updateImage(asset.url, asset.publicId)} onRemove={() => updateImage(null, null)} removeLabel="Remove About image" />
    </div>
    <div className="about-admin-section about-publish"><label><input type="checkbox" checked={form.published} onChange={e => set("published", e.target.checked)} /> Published on the public portfolio</label></div>
    <button className="button" type="submit" disabled={saving}>{saving ? "Saving changes…" : "Save Changes"}</button>
    <button className="admin-btn" type="button" disabled={saving} onClick={() => { setForm(saved); setError(""); setNotice(""); }}>Reset changes</button>
  </form>;
}
