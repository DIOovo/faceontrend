"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { Plus, X } from "lucide-react";
import { CHIPMUNKS_PHOTO_ROLES } from "@/lib/config/chipmunksPhotoRoles";

type PhotoRole = { label: string; description: string; optional: boolean; preview?: string };

function RoleField({ role, file, index, disabled, onChange }: {
  role: PhotoRole; file: File | null; index: number;
  disabled: boolean; onChange: (index: number, file: File | null) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    const url = file ? URL.createObjectURL(file) : null;
    let active = true;
    queueMicrotask(() => { if (active) setPreview(url); });
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [file]);
  return <div className="role-upload-field">
    <label htmlFor={id} className="upload-role-label">
      {role.preview && <Image src={role.preview} alt={`${role.label} reference dancer`} width={40} height={40} className="upload-role-avatar" />}
      <span><strong>{role.label}{role.optional ? " (optional)" : ""}</strong><span className="upload-role-description">{role.description}</span></span>
    </label>
    <input ref={input} id={id} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={disabled} onChange={(event) => {
      const next = event.target.files?.[0];
      if (!next) return;
      onChange(index, next);
    }} />
    <button type="button" className="role-upload-picker" disabled={disabled} onClick={() => input.current?.click()} data-template-event="template_upload_click" data-slot={index + 1}>
      {preview && file ? <Image src={preview} alt={`Uploaded ${role.label}`} width={160} height={120} unoptimized className="role-upload-preview" /> : <Plus size={24} aria-hidden="true" />}
      <span>{file ? `Choose another ${role.label.toLowerCase()} photo` : `Upload ${role.label}`}</span>
      <small>{file ? file.name : "JPG, PNG or WEBP"}</small>
    </button>
    {file && <button type="button" className="role-upload-remove" disabled={disabled} onClick={() => {
      onChange(index, null); if (input.current) input.current.value = "";
    }}><X size={14} aria-hidden="true" /> Remove {role.label.toLowerCase()} photo</button>}
  </div>;
}

export function RolePhotoUploads({ files, disabled, onChange, roles = CHIPMUNKS_PHOTO_ROLES }: {
  roles?: readonly PhotoRole[]; files: readonly (File | null)[]; disabled: boolean; onChange: (index: number, file: File | null) => void;
}) {
  return <div className="role-upload-grid">{roles.map((role, index) => <RoleField key={role.label} role={role} file={files[index] ?? null} index={index} disabled={disabled} onChange={onChange} />)}</div>;
}
