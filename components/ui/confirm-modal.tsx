"use client"

import { GlassModal } from "@/components/ui/glass-modal"
import { GlassButton } from "@/components/ui/glass-button"
import { ReactNode } from "react"

interface ConfirmModalProps {
  isOpen:      boolean
  onClose:     () => void
  onConfirm:   () => void
  title?:      string
  description?: string
  preview?:    ReactNode   // e.g. transaction name + amount
  confirmLabel?: string
  confirmVariant?: "danger" | "positive"
  isLoading?:  boolean
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title        = "Konfirmasi",
  description,
  preview,
  confirmLabel = "Ya, lanjutkan",
  confirmVariant = "danger",
  isLoading    = false,
}: ConfirmModalProps) {
  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      footer={
        <div className="flex gap-2.5">
          <GlassButton
            variant="glass"
            size="md"
            fullWidth
            onClick={onClose}
            disabled={isLoading}
          >
            Batal
          </GlassButton>
          <GlassButton
            variant={confirmVariant}
            size="md"
            fullWidth
            onClick={onConfirm}
            loading={isLoading}
          >
            {confirmLabel}
          </GlassButton>
        </div>
      }
    >
      <div className="space-y-4 py-2">
        {/* Icon */}
        <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-[18px] ${
          confirmVariant === "danger"
            ? "bg-[var(--negative-subtle)]"
            : "bg-[var(--positive-subtle)]"
        }`}>
          {confirmVariant === "danger" ? (
            <svg
              className="h-6 w-6 text-[var(--negative)]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          ) : (
            <svg
              className="h-6 w-6 text-[var(--positive)]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          )}
        </div>

        {/* Text */}
        <div className="text-center space-y-1.5">
          <p className="text-base font-bold text-[var(--text-primary)]">{title}</p>
          {description && (
            <p className="text-sm text-[var(--text-tertiary)] leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* Preview */}
        {preview && (
          <div className="rounded-[14px] bg-[var(--glass-bg-strong)] border border-[var(--border-subtle)] px-4 py-3">
            {preview}
          </div>
        )}
      </div>
    </GlassModal>
  )
}
