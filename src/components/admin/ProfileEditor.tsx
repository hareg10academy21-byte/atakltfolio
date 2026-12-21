"use client";

import { useEffect, useState } from "react";
import MediaUpload from "@/components/admin/MediaUpload";

type SocialLink = { label: string; url: string };
type Profile = {
  name: string;
  headline: string;
  location: string;
  email: string | null;
  bio: string;
  imageUrl: string | null;
  imagePublicId: string | null;
  cvUrl: string | null;
  cvPublicId: string | null;
  socialLinks: { id?: string; label: string; url: string }[];
};

const platforms = ["LinkedIn", "GitHub", "Facebook", "Instagram", "X", "YouTube", "Website"];

async function api(url: string, method = "GET", body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Request failed");
  return result;
}

export default function ProfileEditor() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [socialDraft, setSocialDraft] = useState<SocialLink>({ label: "LinkedIn", url: "" });
  const [editingSocial, setEditingSocial] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    api("/api/portfolio").then(data => {
      if (!active) return;
      const current = data.profile as Profile;
      setProfile(current);
      setSocialLinks(current.socialLinks.map(({ label, url }) => ({ label, url })));
    }).catch(e => { if (active) setError(e instanceof Error ? e.message : "Could not load profile"); });
    return () => { active = false; };
  }, []);

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile(current => current ? { ...current, [key]: value } : current);
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api("/api/profile", "PUT", {
        name: profile.name,
        headline: profile.headline,
        location: profile.location,
        email: profile.email ?? "",
        bio: profile.bio,
        imageUrl: profile.imageUrl,
        imagePublicId: profile.imagePublicId,
        cvUrl: profile.cvUrl,
        cvPublicId: profile.cvPublicId,
      });
      await api("/api/profile/social-links", "PUT", { links: socialLinks });
      setNotice("Profile information and social links saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save profile");
    } finally {
      setBusy(false);
    }
  }

  async function updateMedia(kind: "image" | "cv", url: string | null, publicId: string | null) {
    const result = await api("/api/profile", "PATCH", { kind, url, publicId });
    if (kind === "image") {
      update("imageUrl", url);
      update("imagePublicId", publicId);
    } else {
      update("cvUrl", url);
      update("cvPublicId", publicId);
    }
    setNotice(kind === "image" ? "Profile picture saved." : "CV saved and ready to share.");
    if (result.mediaCleanupRequired) setError("The new file is saved, but Cloudinary could not remove the previous asset.");
  }

  function commitSocialDraft() {
    setError("");
    setNotice("");
    const url = socialDraft.url.trim();
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:") throw new Error("Use an HTTPS profile URL.");
    } catch {
      setError("Enter a valid HTTPS social profile URL.");
      return;
    }
    if (socialLinks.some((item, index) => item.label === socialDraft.label && index !== editingSocial)) {
      setError(`A ${socialDraft.label} link is already listed. Edit that link instead.`);
      return;
    }
    setSocialLinks(current => editingSocial === null
      ? [...current, { label: socialDraft.label, url }]
      : current.map((item, index) => index === editingSocial ? { label: socialDraft.label, url } : item));
    setSocialDraft({ label: "LinkedIn", url: "" });
    setEditingSocial(null);
  }

  if (!profile) return <section className="admin-panel"><h2>Profile</h2>{error ? <p className="error" role="alert">{error}</p> : <p>Loading profile…</p>}</section>;

  return (
    <form className="admin-panel profile-editor" onSubmit={saveProfile}>
      <section className="profile-admin-section">
        <h2>1. Basic Information</h2>
        <div className="admin-fields">
          <label>Name<input required maxLength={160} value={profile.name} onChange={e => update("name", e.target.value)} /></label>
          <label>Headline<input required maxLength={240} value={profile.headline} onChange={e => update("headline", e.target.value)} /></label>
          <label>Location<input required maxLength={160} value={profile.location} onChange={e => update("location", e.target.value)} /></label>
          <label>Email<input type="email" value={profile.email ?? ""} onChange={e => update("email", e.target.value || null)} /></label>
        </div>
      </section>

      <section className="profile-admin-section">
        <h2>2. Profile Picture</h2>
        <p className="profile-help">Upload a JPG, PNG, or WebP image up to 5 MB. Uploads replace the previous picture after Cloudinary confirms the new file.</p>
        <MediaUpload
          folder="portfolio/profile"
          accept="image/jpeg,image/png,image/webp"
          label="Upload profile picture"
          value={profile.imageUrl}
          onUploaded={asset => updateMedia("image", asset.url, asset.publicId)}
          onRemove={() => updateMedia("image", null, null)}
          removeLabel="Remove profile picture"
        />
      </section>

      <section className="profile-admin-section">
        <h2>3. Curriculum Vitae (CV)</h2>
        <p className="profile-help">PDF only, up to 5 MB. The CV is saved to your profile and linked from the public portfolio.</p>
        <MediaUpload
          folder="portfolio/cv"
          accept="application/pdf"
          label="Upload CV"
          value={profile.cvUrl}
          onUploaded={asset => updateMedia("cv", asset.url, asset.publicId)}
          onRemove={() => updateMedia("cv", null, null)}
          removeLabel="Remove CV"
        />
      </section>

      <section className="profile-admin-section">
        <h2>4. Social Links</h2>
        <div className="social-link-editor">
          <label>Platform<select value={socialDraft.label} onChange={e => setSocialDraft(current => ({ ...current, label: e.target.value }))}>{platforms.map(platform => <option key={platform}>{platform}</option>)}</select></label>
          <label>Profile URL<input type="url" placeholder="https://…" value={socialDraft.url} onChange={e => setSocialDraft(current => ({ ...current, url: e.target.value }))} /></label>
          <div className="social-link-buttons">
            <button type="button" className="admin-btn primary" onClick={commitSocialDraft}>{editingSocial === null ? "Add Social Link" : "Update Social Link"}</button>
            {editingSocial !== null && <button type="button" className="admin-btn" onClick={() => { setEditingSocial(null); setSocialDraft({ label: "LinkedIn", url: "" }); }}>Cancel edit</button>}
          </div>
        </div>
        {socialLinks.length === 0 ? <p className="profile-help">No social links added yet.</p> : <div className="social-link-list">{socialLinks.map((link, index) => <div className="social-link-row" key={`${link.label}-${index}`}><div><strong>{link.label}</strong><a href={link.url} target="_blank" rel="noreferrer">{link.url}</a></div><div><button type="button" className="admin-btn" onClick={() => { setEditingSocial(index); setSocialDraft(link); }}>Edit</button><button type="button" className="admin-btn danger" onClick={() => { setSocialLinks(current => current.filter((_, itemIndex) => itemIndex !== index)); if (editingSocial === index) setEditingSocial(null); }}>Delete</button></div></div>)}</div>}
      </section>

      <section className="profile-admin-section">
        <h2>5. Biography</h2>
        <label className="profile-biography">Biography<textarea rows={9} maxLength={10000} value={profile.bio} onChange={e => update("bio", e.target.value)} /></label>
      </section>

      {error && <p className="error" role="alert">{error}</p>}
      {notice && <p className="success" role="status">{notice}</p>}
      <button type="submit" className="button" disabled={busy}>{busy ? "Saving profile…" : "Save profile"}</button>
    </form>
  );
}
