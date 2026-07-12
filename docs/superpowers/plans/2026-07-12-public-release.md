# Public Release Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce a documented public beta package for Ibadah Dulu 0.5.1.

**Architecture:** Keep MIT source licensing separate from CC0 audio licensing. Build normally, then sanitize a fresh public portable folder before archiving.

**Tech Stack:** Electron, TypeScript, Node.js, PowerShell.

## Global Constraints

- Author: Hamba Allah.
- Exclude `Adzan.wav` from public artifacts.
- Preserve Windows and Linux source compatibility.

### Task 1: Metadata and documentation

- [ ] Add MIT LICENSE, author metadata, privacy notice, audio notice, and public README.
- [ ] Validate package.json.

### Task 2: Public artifact

- [ ] Run production build and all tests.
- [ ] Copy portable output into a fresh public folder.
- [ ] Remove the unverified third-party audio.
- [ ] Add release documents, create ZIP and SHA-256 checksum.
- [ ] Inspect archive contents and verify required files.
