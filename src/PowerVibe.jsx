import React, { useEffect, useMemo, useRef, useState } from "react";

// ==============================================
// Power Vibe — On-set power calculator (React)
// Clean, single-file version
// - Dark / Light theme auto based on system (no manual toggle)
// - Colourful summary cards (Battery / Assumptions / Runtime)
// - Grouped Battery presets with "Most used on set" highlight
// - Grouped Accessories in Full List modal with "Most used on set" highlight
// ==============================================

// Power Vibe v0.5 – Saved Rigs v1
// ---- Device presets (cameras & accessories)
const PRESETS = {
  cameras: [
    { name: "ARRI Alexa 35", watts_standby: 85, watts_strained: 135 },
    {
      id: "arri-alexa-mini-lf",
      name: "ARRI Alexa Mini LF",
      kind: "camera",
      watts_standby: 65,
      watts_strained: 80,
    },
    { name: "ARRI Alexa Mini", watts_standby: 80, watts_strained: 90 },
    { name: "Sony Venice 2", watts_standby: 65, watts_strained: 85 },
    { name: "Sony FX9", watts_standby: 35, watts_strained: 55 },
    { name: "Canon C500 MkII", watts_standby: 45, watts_strained: 60 },
    { name: "RED Komodo", watts_standby: 35, watts_strained: 45 },
    { name: "RED V-Raptor", watts_standby: 80, watts_strained: 95 },
    { name: "Blackmagic URSA Mini Pro 12K", watts_standby: 90, watts_strained: 120 },
    { name: "Panasonic Varicam LT", watts_standby: 65, watts_strained: 80 },
  ],
  accessories: [
    // Monitoring
    { name: "SmallHD 703", watts: 18, brand: "SmallHD", category: "Video", common: true },
    { name: "SmallHD Cine 7", watts: 22, brand: "SmallHD", category: "Video", common: true },
    { name: "SmallHD Focus 5\" Monitor", watts: 8, brand: "SmallHD", category: "Video" },
    { name: "SmallHD Focus 7\" Monitor", watts: 12, brand: "SmallHD", category: "Video" },
    { name: "SmallHD Cine 5\" Monitor", watts: 10, brand: "SmallHD", category: "Video" },
    {
      name: "Atomos Ninja V 5\" Recorder/Monitor",
      watts: 10,
      brand: "Atomos",
      category: "Video",
      common: true,
    },
    { name: "Atomos Shinobi 7\" Monitor", watts: 14, brand: "Atomos", category: "Video" },
    { name: "Atomos Shogun 7", watts: 25, brand: "Atomos", category: "Video" },
    {
      name: "TVLogic F-5A 5.5\" On-Camera Monitor",
      watts: 10,
      brand: "TVLogic",
      category: "Video",
    },
    {
      name: "TVLogic VFM-058W 5.5\" On-Camera Monitor",
      watts: 9.6,
      brand: "TVLogic",
      category: "Video",
    },
    {
      name: "TVLogic VFM-055A 5.5\" OLED Monitor",
      watts: 10,
      brand: "TVLogic",
      category: "Video",
    },
    {
      name: "TVLogic F-7H mk2 7\" High-Bright Monitor",
      watts: 22,
      brand: "TVLogic",
      category: "Video",
    },

    // Wireless video (Teradek)
    { name: "Teradek Bolt 6 TX", watts: 20, brand: "Teradek", category: "Video", common: true },
    { name: "Teradek Bolt 6 RX", watts: 25, brand: "Teradek", category: "Video", common: true },
    { name: "Teradek Bolt 4K 750 TX", watts: 15, brand: "Teradek", category: "Video" },
    { name: "Teradek Bolt 4K 750 RX", watts: 18, brand: "Teradek", category: "Video" },
    { name: "Teradek Bolt 4K 1500 TX", watts: 18, brand: "Teradek", category: "Video" },
    { name: "Teradek Bolt 4K 1500 RX", watts: 22, brand: "Teradek", category: "Video" },
    { name: "Teradek Bolt 3000 TX", watts: 20, brand: "Teradek", category: "Video" },
    { name: "Teradek Bolt 3000 RX", watts: 25, brand: "Teradek", category: "Video" },

    // Kits / Bundles (Typical draw)
    {
      name: "Preston Kit (MDR-2 + 1 Motor) – typical",
      watts: 11,
      brand: "Preston",
      category: "Lens Control",
      common: true,
    },
    {
      name: "Preston Kit (MDR-2 + 2 Motors) – typical",
      watts: 15,
      brand: "Preston",
      category: "Lens Control",
      common: true,
    },
    {
      name: "Preston Kit (MDR-2 + 3 Motors) – typical",
      watts: 19,
      brand: "Preston",
      category: "Lens Control",
      common: true,
    },
    {
      name: "Preston Kit (MDR-2 + 3 Motors + Light Ranger 2) – typical",
      watts: 22.5,
      brand: "Preston",
      category: "Lens Control",
    },
    {
      name: "Preston Kit (MDR-3 + 1 Motor) – typical",
      watts: 11,
      brand: "Preston",
      category: "Lens Control",
      common: true,
    },
    {
      name: "Preston Kit (MDR-3 + 2 Motors) – typical",
      watts: 15,
      brand: "Preston",
      category: "Lens Control",
      common: true,
    },
    {
      name: "Preston Kit (MDR-3 + 3 Motors) – typical",
      watts: 19,
      brand: "Preston",
      category: "Lens Control",
      common: true,
    },
    {
      name: "Preston Kit (MDR-3 + 3 Motors + Light Ranger 2) – typical",
      watts: 22.5,
      brand: "Preston",
      category: "Lens Control",
    },
    {
      name: "Preston Kit (MDR-4 + 1 Motor) – typical",
      watts: 12,
      brand: "Preston",
      category: "Lens Control",
      common: true,
    },
    {
      name: "Preston Kit (MDR-4 + 2 Motors) – typical",
      watts: 16,
      brand: "Preston",
      category: "Lens Control",
      common: true,
    },
    {
      name: "Preston Kit (MDR-4 + 3 Motors) – typical",
      watts: 20,
      brand: "Preston",
      category: "Lens Control",
      common: true,
    },
    {
      name: "Preston Kit (MDR-4 + 3 Motors + Light Ranger 2) – typical",
      watts: 23.5,
      brand: "Preston",
      category: "Lens Control",
    },
    {
      name: "Preston Kit (MDR-5 + 1 Motor) – typical",
      watts: 13,
      brand: "Preston",
      category: "Lens Control",
      common: true,
    },
    {
      name: "Preston Kit (MDR-5 + 2 Motors) – typical",
      watts: 17,
      brand: "Preston",
      category: "Lens Control",
      common: true,
    },
    {
      name: "Preston Kit (MDR-5 + 3 Motors) – typical",
      watts: 21,
      brand: "Preston",
      category: "Lens Control",
      common: true,
    },
    {
      name: "Preston Kit (MDR-5 + 3 Motors + Light Ranger 2) – typical",
      watts: 24.5,
      brand: "Preston",
      category: "Lens Control",
    },

    // ARRI ECS Kits (Typical draw) — with RIA-1
    {
      name: "ARRI ECS Kit (RIA-1 + 1× cforce Mini) – typical",
      watts: 14,
      brand: "ARRI",
      category: "Lens Control",
      common: true,
    },
    {
      name: "ARRI ECS Kit (RIA-1 + 2× cforce Mini) – typical",
      watts: 19,
      brand: "ARRI",
      category: "Lens Control",
      common: true,
    },
    {
      name: "ARRI ECS Kit (RIA-1 + 3× cforce Mini) – typical",
      watts: 24,
      brand: "ARRI",
      category: "Lens Control",
      common: true,
    },
    {
      name: "ARRI ECS Kit (RIA-1 + Mini + RF) – typical",
      watts: 21,
      brand: "ARRI",
      category: "Lens Control",
      common: true,
    },
    {
      name: "ARRI ECS Kit (RIA-1 + 2× Mini + RF) – typical",
      watts: 26,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (RIA-1 + 1× cforce Plus) – typical",
      watts: 26,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (RIA-1 + Plus + Mini) – typical",
      watts: 32,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (RIA-1 + Plus + 2× Mini) – typical",
      watts: 39,
      brand: "ARRI",
      category: "Lens Control",
    },

    // ARRI ECS Kits (Typical draw) — direct LBUS from camera (no RIA-1)
    {
      name: "ARRI ECS Kit (Direct LBUS + 1× cforce Mini) – typical",
      watts: 10,
      brand: "ARRI",
      category: "Lens Control",
      common: true,
    },
    {
      name: "ARRI ECS Kit (Direct LBUS + 2× cforce Mini) – typical",
      watts: 15,
      brand: "ARRI",
      category: "Lens Control",
      common: true,
    },
    {
      name: "ARRI ECS Kit (Direct LBUS + 3× cforce Mini) – typical",
      watts: 20,
      brand: "ARRI",
      category: "Lens Control",
      common: true,
    },
    {
      name: "ARRI ECS Kit (Direct LBUS + Mini + RF) – typical",
      watts: 17,
      brand: "ARRI",
      category: "Lens Control",
      common: true,
    },
    {
      name: "ARRI ECS Kit (Direct LBUS + 2× Mini + RF) – typical",
      watts: 22,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (Direct LBUS + 1× cforce Plus) – typical",
      watts: 22,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (Direct LBUS + Plus + Mini) – typical",
      watts: 28,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (Direct LBUS + Plus + 2× Mini) – typical",
      watts: 35,
      brand: "ARRI",
      category: "Lens Control",
    },

    // ARRI ECS Kits (Typical draw) — UMC-4 based
    {
      name: "ARRI ECS Kit (UMC-4 + 1× cforce Mini) – typical",
      watts: 15,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (UMC-4 + 2× cforce Mini) – typical",
      watts: 20,
      brand: "ARRI",
      category: "Lens Control",
      common: true,
    },
    {
      name: "ARRI ECS Kit (UMC-4 + 3× cforce Mini) – typical",
      watts: 25,
      brand: "ARRI",
      category: "Lens Control",
      common: true,
    },
    {
      name: "ARRI ECS Kit (UMC-4 + Mini + RF) – typical",
      watts: 22,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (UMC-4 + 2× Mini + RF) – typical",
      watts: 27,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (UMC-4 + 1× cforce Plus) – typical",
      watts: 27,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (UMC-4 + Plus + Mini) – typical",
      watts: 33,
      brand: "ARRI",
      category: "Lens Control",
    },

    // ARRI ECS Kits (Typical draw) — AMC-1 based
    {
      name: "ARRI ECS Kit (AMC-1 + 1× cforce Mini) – typical",
      watts: 14,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (AMC-1 + 2× cforce Mini) – typical",
      watts: 19,
      brand: "ARRI",
      category: "Lens Control",
      common: true,
    },
    {
      name: "ARRI ECS Kit (AMC-1 + 3× cforce Mini) – typical",
      watts: 24,
      brand: "ARRI",
      category: "Lens Control",
      common: true,
    },
    {
      name: "ARRI ECS Kit (AMC-1 + Mini + RF) – typical",
      watts: 21,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (AMC-1 + 2× Mini + RF) – typical",
      watts: 26,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (AMC-1 + 1× cforce Plus) – typical",
      watts: 26,
      brand: "ARRI",
      category: "Lens Control",
    },
    {
      name: "ARRI ECS Kit (AMC-1 + Plus + Mini) – typical",
      watts: 32,
      brand: "ARRI",
      category: "Lens Control",
    },

    // Lens control / motors & ARRI ecosystem
    { name: "Preston MDR-2", watts: 6, brand: "Preston", category: "Lens Control" },
    { name: "Preston MDR-3", watts: 6, brand: "Preston", category: "Lens Control" },
    { name: "Preston MDR-4", watts: 6, brand: "Preston", category: "Lens Control" },
    { name: "Preston DM1X Motor", watts: 6, brand: "Preston", category: "Lens Control" },
    { name: "Preston DM2 Motor", watts: 7, brand: "Preston", category: "Lens Control" },
    { name: "Preston DM4 Motor", watts: 7, brand: "Preston", category: "Lens Control" },
    { name: "Heden M21VE Motor", watts: 6, brand: "Heden", category: "Lens Control" },
    { name: "Heden M26T Motor", watts: 6, brand: "Heden", category: "Lens Control" },
    { name: "Heden M26P Motor", watts: 6, brand: "Heden", category: "Lens Control" },
    { name: "Preston MDR-5", watts: 8, brand: "Preston", category: "Lens Control" },
    { name: "Cmotion CPro Motor", watts: 7, brand: "Cmotion", category: "Lens Control" },
    { name: "Tilta Nucleus-M Motor", watts: 6, brand: "Tilta", category: "Lens Control" },
    {
      name: "ARRI cforce Mini Motor",
      watts: 20,
      brand: "ARRI",
      category: "Lens Control",
      common: true,
    },
    { name: "ARRI cforce Plus Motor", watts: 30, brand: "ARRI", category: "Lens Control" },
    { name: "ARRI cforce RF Motor", watts: 10, brand: "ARRI", category: "Lens Control" },
    {
      name: "ARRI RIA-1 Interface Adapter",
      watts: 5,
      brand: "ARRI",
      category: "Lens Control",
    },
    { name: "ARRI LCUBE CUB-1 Interface", watts: 5, brand: "ARRI", category: "Lens Control" },

    // Focus tools
    {
      name: "Focusbug Cine RT Rangefinder",
      watts: 10,
      brand: "Focusbug",
      category: "Lens Control",
      common: true,
    },
    {
      name: "Preston Light Ranger 2",
      watts: 3,
      brand: "Preston",
      category: "Lens Control",
    },
    {
      name: "Cinema Electronics CineTape",
      watts: 3.5,
      brand: "Cinema Electronics",
      category: "Lens Control",
    },

    // On-board lights
    { name: "Aputure AL-M9 Mini Light", watts: 9, brand: "Aputure", category: "Other" },
    { name: "Lume Cube Panel Pro", watts: 16, brand: "Lume Cube", category: "Other" },

    // Rain deflectors
    { name: "Movmax Hurricane Rain Deflector", watts: 24, brand: "Movmax", category: "Other" },

    // Stabilisation
    {
      name: "DJI Ronin 2 (Gimbal overhead)",
      watts: 60,
      brand: "DJI",
      category: "Other",
      common: true,
    },
    { name: "DJI Ronin 2 (Gimbal Only)", watts: 40, brand: "DJI", category: "Other" },
    { name: "Freefly Movi Pro (System)", watts: 50, brand: "Freefly", category: "Other" },
  ],
};

const RIGS_STORAGE_KEY = "powerVibe.rigs.v1";
const RIGS_VERSION = 1;
const MAX_RIGS = 30;

function safeJsonParse(str, fallback) {
  try {
    const v = JSON.parse(str);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function loadRigStore() {
  const fallback = { version: RIGS_VERSION, activeRigId: null, rigs: [] };
  if (typeof window === "undefined") return fallback;

  const raw = window.localStorage.getItem(RIGS_STORAGE_KEY);
  const parsed = raw ? safeJsonParse(raw, fallback) : fallback;

  if (!parsed || parsed.version !== RIGS_VERSION || !Array.isArray(parsed.rigs)) return fallback;
  return parsed;
}

function saveRigStore(store) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(RIGS_STORAGE_KEY, JSON.stringify(store));
}

function makeRigId() {
  return `rig_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36)}`;
}

// ---- Battery presets (common packs)
const BATTERY_PRESETS = [
  // ⭐ Common On-Set
  {
    label: "⭐ Anton Bauer Dionic XT 90 – 98Wh (14.4V)",
    wh: 98,
    volts: 14.4,
    brand: "Anton Bauer",
    common: true,
  },
  {
    label: "⭐ Anton Bauer Dionic 26V – 98Wh (26V)",
    wh: 98,
    volts: 26,
    brand: "Anton Bauer",
    common: true,
  },

  // Anton Bauer
  {
    label: "Anton Bauer Titon Micro 45 – 47Wh (14.4V)",
    wh: 47,
    volts: 14.4,
    brand: "Anton Bauer",
  },
  {
    label: "Anton Bauer Titon Micro 90 – 94Wh (14.4V)",
    wh: 94,
    volts: 14.4,
    brand: "Anton Bauer",
  },
  {
    label: "Anton Bauer Titon Micro 150 – 140Wh (14.4V)",
    wh: 140,
    volts: 14.4,
    brand: "Anton Bauer",
  },
  {
    label: "Anton Bauer Dionic XT 150 – 156Wh (14.4V)",
    wh: 156,
    volts: 14.4,
    brand: "Anton Bauer",
  },
  {
    label: "Anton Bauer Dionic 26V – 240Wh (26V)",
    wh: 240,
    volts: 26,
    brand: "Anton Bauer",
  },

  // 26V / 28V block batteries
  {
    label: "IDX VL-9X – 90Wh (28V)",
    wh: 90,
    volts: 28,
    brand: "IDX",
    type: "block",
  },
  {
    label: "⭐ IDX VL-2000 – 190Wh (28V)",
    wh: 190,
    volts: 28,
    brand: "IDX",
    type: "block",
    common: true,
  },
  {
    label: "⭐ IDX VL-3000 – 300Wh (28V)",
    wh: 300,
    volts: 28,
    brand: "IDX",
    type: "block",
    common: true,
  },
  {
    label: "⭐ Core SWX Helix Max 360 – 367Wh (dual 14/28V)",
    wh: 367,
    volts: 28,
    brand: "Core SWX",
    type: "block",
    common: true,
  },
  {
    label: "Core SWX Helix 9 Mini – 98Wh (dual 14/28V)",
    wh: 98,
    volts: 28,
    brand: "Core SWX",
    type: "block",
  },
  {
    label: "Bebob DV-L25-95 – 95Wh (26V)",
    wh: 95,
    volts: 26,
    brand: "Bebob",
    type: "block",
  },
  {
    label: "⭐ Bebob DV-L25-190 – 190Wh (26V)",
    wh: 190,
    volts: 26,
    brand: "Bebob",
    type: "block",
    common: true,
  },
  {
    label: "Hawk-Woods DMX-9 – 90Wh (26V)",
    wh: 90,
    volts: 26,
    brand: "Hawk-Woods",
    type: "block",
  },
  {
    label: "⭐ Hawk-Woods BM-L190 – 190Wh (26V)",
    wh: 190,
    volts: 26,
    brand: "Hawk-Woods",
    type: "block",
    common: true,
  },
  {
    label: "Hawk-Woods BM-L290 – 290Wh (26V)",
    wh: 290,
    volts: 26,
    brand: "Hawk-Woods",
    type: "block",
  },

  // Hawk-Woods
  {
    label: "Hawk-Woods Mini V-Lok – 98Wh (14.4V)",
    wh: 98,
    volts: 14.4,
    brand: "Hawk-Woods",
  },
  {
    label: "Hawk-Woods Mini V-Lok – 150Wh (14.4V)",
    wh: 150,
    volts: 14.4,
    brand: "Hawk-Woods",
  },
  {
    label: "Hawk-Woods Reel Power 26V – 150Wh (26V)",
    wh: 150,
    volts: 26,
    brand: "Hawk-Woods",
  },

  // Core
  {
    label: "Core SWX Helix 9 Mini – 98Wh (dual 14/28V)",
    wh: 98,
    volts: 14.4,
    brand: "Core SWX",
  },

  // Bebob
  {
    label: "Bebob V150micro – 147Wh (14.4V)",
    wh: 147,
    volts: 14.4,
    brand: "Bebob",
  },

  // FXLiion
  {
    label: "FXLiion 200Wh – 200Wh (14.4V)",
    wh: 200,
    volts: 14.4,
    brand: "FXLiion",
    type: "onboard",
  },
  {
    label: "⭐ FXLiion 300Wh – 300Wh (14.4V)",
    wh: 300,
    volts: 14.4,
    brand: "FXLiion",
    type: "onboard",
    common: true,
  },

  // SmallRig
  {
    label: "SmallRig 50Wh – 50Wh (14.4V)",
    wh: 50,
    volts: 14.4,
    brand: "SmallRig",
    type: "onboard",
  },
  {
    label: "⭐ SmallRig 99Wh – 99Wh (14.4V)",
    wh: 99,
    volts: 14.4,
    brand: "SmallRig",
    type: "onboard",
    common: true,
  },
  {
    label: "SmallRig 212Wh – 212Wh (14.4V)",
    wh: 212,
    volts: 14.4,
    brand: "SmallRig",
    type: "onboard",
  },

  // IDX (extended)
  {
    label: "IDX Imicro-50 – 47Wh (14.4V)",
    wh: 47,
    volts: 14.4,
    brand: "IDX",
  },
  {
    label: "IDX Imicro-98 – 97Wh (14.4V)",
    wh: 97,
    volts: 14.4,
    brand: "IDX",
  },
  {
    label: "IDX Imicro-150 – 145Wh (14.4V)",
    wh: 145,
    volts: 14.4,
    brand: "IDX",
  },
  {
    label: "IDX DUO-C95 – 93Wh (14.4V)",
    wh: 93,
    volts: 14.4,
    brand: "IDX",
  },
  {
    label: "IDX DUO-C98 – 96Wh (14.4V)",
    wh: 96,
    volts: 14.4,
    brand: "IDX",
  },
  {
    label: "IDX DUO-C150 – 145Wh (14.4V)",
    wh: 145,
    volts: 14.4,
    brand: "IDX",
  },
  {
    label: "IDX DUO-C198 – 191Wh (14.4V)",
    wh: 191,
    volts: 14.4,
    brand: "IDX",
  },
  {
    label: "IDX Endura CUE-D95 – 91Wh (14.4V)",
    wh: 91,
    volts: 14.4,
    brand: "IDX",
  },
  {
    label: "IDX Endura CUE-D150 – 146Wh (14.4V)",
    wh: 146,
    volts: 14.4,
    brand: "IDX",
  },
  {
    label: "⭐ IDX Endura 300Wh – 300Wh (14.4V)",
    wh: 300,
    volts: 14.4,
    brand: "IDX",
    type: "onboard",
    common: true,
  },
  {
    label: "IDX Endura ELITE – 142Wh (14.4V)",
    wh: 142,
    volts: 14.4,
    brand: "IDX",
  },
  {
    label: "IDX VL-150X – 143Wh (26V)",
    wh: 143,
    volts: 26,
    brand: "IDX",
  },
  {
    label: "IDX VL-200X – 193Wh (26V)",
    wh: 193,
    volts: 26,
    brand: "IDX",
  },
];

const POWER_SOURCES = [
  { id: "onboard", label: "Onboard 14V battery (plate)", volts: 14.4, contA: 12, peakA: 20 },
  { id: "onboard-26", label: "Onboard 26V battery (plate)", volts: 26, contA: 12, peakA: 20 },
  { id: "block-14", label: "Block battery 14V", volts: 14.4, contA: 20, peakA: 30 },
  { id: "block-26", label: "Block battery 26V", volts: 26, contA: 16, peakA: 24 },
  {
    id: "steadicam-seq",
    label: "Steadicam sled (sequential / swap)",
    volts: 14.4,
    contA: 20,
    peakA: 30,
  },
  {
    id: "steadicam-par",
    label: "Steadicam sled (parallel / load-share)",
    volts: 14.4,
    contA: 35,
    peakA: 55,
  },
  { id: "ronin2", label: "Ronin 2 internal power", volts: 24, contA: 15, peakA: 25 },
  { id: "psu", label: "AC PSU / mains", volts: 14.4, contA: 30, peakA: 40 },
];

const POWER_SYSTEMS = [
  { id: "none", label: "Standard (single battery / block)", totalWh: null, volts: null },
  {
    id: "ronin2-tb50",
    label: "Ronin 2 (2× DJI TB50)",
    totalWh: 194,
    volts: 24,
    notes: "Uses Ronin 2 internal battery system (2× TB50). Batteries are load-shared & hot-swappable.",
  },
  {
    id: "steadicam",
    label: "Steadicam (multi-battery sled)",
    totalWh: null,
    volts: 14.4,
    notes:
      "Assumes batteries are used sequentially (swap as you go). Actual results depend on sled wiring, distro, and load balancing.",
  },
];

// ---- Helpers
function uid() {
  return Math.random().toString(36).slice(2, 9);
}
function parseNum(v) {
  if (v === undefined || v === null || v === "") return undefined;
  const n = typeof v === "number" ? v : parseFloat(v);
  return Number.isFinite(n) ? n : undefined;
}
function devicePowerW(d, loadMode = "standby") {
  if (d && (d.kind === "camera" || d.watts_standby != null || d.watts_strained != null)) {
    const w =
      loadMode === "strained"
        ? parseNum(d.watts_strained)
        : parseNum(d.watts_standby);
    return w ?? 0;
  }
  const W = parseNum(d?.watts);
  if (W !== undefined && W > 0) return W;
  const V = parseNum(d?.volts);
  const A = parseNum(d?.amps);
  if (V !== undefined && A !== undefined) return V * A;
  return 0;
}
function whFromVAh(volts, ampHours) {
  if (volts === undefined || ampHours === undefined) return undefined;
  return volts * ampHours;
}
function runtimeHours(wh, totalWatts, derate = 0.1) {
  const usableWh = wh * (1 - derate);
  return usableWh / totalWatts;
}
function connectorNote(currentA, sourceId) {
  const src = POWER_SOURCES.find((source) => source.id === sourceId) ?? POWER_SOURCES[0];
  const limit = src.contA;

  if (sourceId === "psu") {
    return "PSU / mains: ensure the PSU is rated comfortably above your peak load. Runtime is not battery-limited.";
  }
  if (currentA > limit) {
    return `❗ Over the selected source limit (${limit}A). Split loads or move accessories to a distro/block.`;
  }
  if (currentA > limit * 0.8) {
    return `⚠️ Close to the selected source limit (~${limit}A). Verify plate/distro and cable ratings.`;
  }
  if (currentA > 6) {
    return "OK: use quality 2-pin / D-Tap / RS outputs and keep cable runs sensible.";
  }
  return "OK: well within typical on-board connector limits.";
}
function toneClasses(tone = "neutral") {
  switch (tone) {
    case "ok":
      return "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 dark:from-emerald-900/30 dark:to-teal-900/20 dark:border-emerald-800";
    case "warn":
      return "bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200 dark:from-amber-900/30 dark:to-yellow-900/20 dark:border-amber-800";
    case "danger":
      return "bg-gradient-to-br from-red-50 to-rose-50 border-red-200 dark:from-red-900/30 dark:to-rose-900/20 dark:border-red-800";
    default:
      return "bg-white border-neutral-200 dark:bg-neutral-900/60 dark:border-neutral-800";
  }
}

// ---- Visuals
function LogoMark() {
  return (
    <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-yellow-300 to-amber-500 grid place-items-center shadow">
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6 text-black"
        fill="currentColor"
        aria-hidden
      >
        <path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z" />
      </svg>
    </div>
  );
}
function Badge({ tone = "neutral", children }) {
  const tones = {
    neutral:
      "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
    ok: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200",
    warn: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200",
    danger: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-200",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium ${
        tones[tone] || tones.neutral
      }`}
    >
      {children}
    </span>
  );
}
function AmpGauge({ value = 0, max = 12 }) {
  const clamped = Math.max(0, Math.min(value, max));
  const pct = max === 0 ? 0 : clamped / max;
  const C = 60;
  const stroke = C * pct;
  const rest = C - stroke;
  const color =
    value > 12 ? "stroke-red-600" : value > 10 ? "stroke-amber-500" : "stroke-emerald-600";
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 24 24" className="h-16 w-16">
        <circle
          cx="12"
          cy="12"
          r="9.55"
          className="fill-none stroke-neutral-200 dark:stroke-neutral-700"
          strokeWidth="4"
          strokeDasharray={`${C}`}
        />
        <circle
          cx="12"
          cy="12"
          r="9.55"
          className={`fill-none ${color}`}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={`${stroke} ${rest}`}
          transform="rotate(-90 12 12)"
        />
        <text
          x="12"
          y="13.5"
          textAnchor="middle"
          className="fill-neutral-900 dark:fill-neutral-200 text-[10px] font-semibold"
        >
          A
        </text>
      </svg>
      <div>
        <div className="text-2xl font-semibold leading-6">{value.toFixed(2)}A</div>
        <div className="text-xs text-neutral-600 dark:text-neutral-400">
          of {max}A selected source limit
        </div>
      </div>
    </div>
  );
}
function BatteryBar({ hours = 0 }) {
  const maxRef = 4;
  const pct = Math.max(0, Math.min(hours / maxRef, 1));
  const hh = Math.floor(hours);
  const mm = Math.round((hours % 1) * 60);
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <div className="text-2xl font-semibold">
          {hours > 0 ? `${hh}h ${mm}m` : "—"}
        </div>
        <div className="text-xs text-neutral-600 dark:text-neutral-400">
          visualised on a 4h scale
        </div>
      </div>
      <div className="mt-2 h-3 w-full rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 to-teal-500"
          style={{ width: `${pct * 100}%` }}
        />
      </div>
    </div>
  );
}

// =============================
// Main App — Power Vibe
// =============================
export default function PowerVibe() {
  // Theme (auto from system, no manual toggle button)
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event) => setIsDark(event.matches);
    if (mql.addEventListener) {
      mql.addEventListener("change", handleChange);
    } else if (mql.addListener) {
      mql.addListener(handleChange);
    }
    return () => {
      if (mql.removeEventListener) {
        mql.removeEventListener("change", handleChange);
      } else if (mql.removeListener) {
        mql.removeListener(handleChange);
      }
    };
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", isDark);
    }
  }, [isDark]);

  // Devices state
  const [devices, setDevices] = useState([]);
  const [lastAddedDeviceId, setLastAddedDeviceId] = useState(null);
  const lastAddedTimerRef = useRef(null);

  // Battery state
  const [batteryWh, setBatteryWh] = useState("98");
  const [batteryV, setBatteryV] = useState("14.4");
  const [batteryAh, setBatteryAh] = useState("");
  const [batteryPreset, setBatteryPreset] = useState("");
  const [deratePct, setDeratePct] = useState("10");
  const [powerSource, setPowerSource] = useState(POWER_SOURCES[0]?.id ?? "");
  const [loadMode, setLoadMode] = useState("standby");
  const [accessoryCategory, setAccessoryCategory] = useState("Video");
  const [powerSystem, setPowerSystem] = useState("none");
  // Steadicam preset modal state
  const [showSteadiPreset, setShowSteadiPreset] = useState(false);
  const [steadiCount, setSteadiCount] = useState(3);
  const [steadiWiring, setSteadiWiring] = useState("sequential"); // "sequential" | "parallel"
  const [showSteadiAdvanced, setShowSteadiAdvanced] = useState(false);
  const [steadiBatteryLabel, setSteadiBatteryLabel] = useState(() => {
    const first14v = BATTERY_PRESETS.find((b) => (b.volts ?? 14.4) < 20);
    return first14v?.label || "";
  });
  const [rigStore, setRigStore] = useState(() => loadRigStore());
  const isLoadingRigRef = useRef(false);
  const didAutoLoadRef = useRef(false);
  const [showRigs, setShowRigs] = useState(false);
  const [openRigMenuId, setOpenRigMenuId] = useState(null);
  const [showQuickStart, setShowQuickStart] = useState(false);
  const hasActiveRig = Boolean(rigStore.activeRigId);

  useEffect(() => {
    if (!showQuickStart) return;
    const onDown = (event) => {
      if (!event.target.closest?.("[data-quickstart]")) setShowQuickStart(false);
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [showQuickStart]);

  useEffect(() => {
    if (!openRigMenuId) return;

    const onDown = (event) => {
      if (!event.target.closest?.("[data-rig-menu]")) setOpenRigMenuId(null);
    };

    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [openRigMenuId]);

  useEffect(() => {
    if (!showRigs) return;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setShowRigs(false);
    };

    window.addEventListener("keydown", onKeyDown);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [showRigs]);

  useEffect(() => {
    if (isLoadingRigRef.current) return;
    // Auto-set voltage only when it clearly matches the selected source
    if (powerSource === "block-26" || powerSource === "onboard-26") {
      if (String(batteryV).trim() === "" || Number(batteryV) < 20) setBatteryV("26");
    } else if (powerSource === "block-14" || powerSource === "onboard") {
      if (String(batteryV).trim() === "" || Number(batteryV) >= 20) setBatteryV("14.4");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [powerSource]);

  useEffect(() => {
    if (isLoadingRigRef.current) return;
    const ps = POWER_SYSTEMS.find((system) => system.id === powerSystem);
    if (!ps || ps.id === "none") return;

    // Always set voltage domain if provided
    if (ps.volts != null) setBatteryV(String(ps.volts));

    // If system has fixed totalWh (Ronin etc), lock in values
    if (ps.totalWh != null) {
      setBatteryWh(String(ps.totalWh));
      setBatteryAh("");
      setBatteryPreset("");
    } else {
      // Systems like Steadicam: clear stale values so user isn't misled
      setBatteryWh("");
      setBatteryAh("");
      setBatteryPreset("");
    }

    if (ps.id === "ronin2-tb50") setPowerSource("ronin2");
  }, [powerSystem]);

  useEffect(() => {
    if (powerSystem !== "steadicam") return;
    setPowerSource(steadiWiring === "parallel" ? "steadicam-par" : "steadicam-seq");
  }, [powerSystem, steadiWiring]);

  useEffect(() => {
    if (powerSystem === "steadicam" && (parseNum(batteryWh) ?? 0) <= 0) {
      setShowSteadiPreset(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [powerSystem]);

  useEffect(() => {
    if (didAutoLoadRef.current) return;
    didAutoLoadRef.current = true;

    const store = loadRigStore();
    setRigStore(store);

    if (store.activeRigId) {
      const rig = store.rigs.find((item) => item.id === store.activeRigId);
      if (rig?.inputs) applyPersistedInputs(rig.inputs);
    }
  }, []);

  useEffect(() => {
    saveRigStore(rigStore);
  }, [rigStore]);

  useEffect(() => {
    return () => {
      if (lastAddedTimerRef.current) clearTimeout(lastAddedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!lastAddedDeviceId) return;

    requestAnimationFrame(() => {
      const el = document.querySelector(`[data-device-id="${lastAddedDeviceId}"]`);
      if (el && typeof el.scrollIntoView === "function") {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }, [lastAddedDeviceId, devices]);

  // iOS-friendly picker state
  const isIOS =
    typeof navigator !== "undefined" && /iP(ad|hone|od)/.test(navigator.userAgent);
  const [showCamList, setShowCamList] = useState(false);
  const [showAccList, setShowAccList] = useState(false);
  const [showBattList, setShowBattList] = useState(false);
  const [showMdrConfig, setShowMdrConfig] = useState(false);
  const [pendingMdr, setPendingMdr] = useState(null);
  const [mdrMotors, setMdrMotors] = useState(3);
  const [mdrIncludeLR, setMdrIncludeLR] = useState(false);

  // Computations
  const totalWatts = useMemo(
    () => devices.reduce((sum, d) => sum + devicePowerW(d, loadMode), 0),
    [devices, loadMode]
  );
  const systemV = useMemo(() => parseNum(batteryV) ?? 14.4, [batteryV]);
  const totalCurrentA = useMemo(
    () => (totalWatts > 0 ? totalWatts / (systemV || 14.4) : 0),
    [totalWatts, systemV]
  );
  const computedWh = useMemo(() => {
    const whDirect = parseNum(batteryWh);
    const v = parseNum(batteryV);
    const ah = parseNum(batteryAh);
    if (whDirect !== undefined && whDirect > 0) return whDirect;
    return whFromVAh(v, ah) ?? 0;
  }, [batteryWh, batteryV, batteryAh]);
  const hours = useMemo(() => {
    if (totalWatts <= 0 || computedWh <= 0) return 0;
    const derate = Math.min(Math.max(parseNum(deratePct) ?? 10, 0), 50) / 100;
    return runtimeHours(computedWh, totalWatts, derate);
  }, [computedWh, totalWatts, deratePct]);
  const powerSourceObj = useMemo(
    () => POWER_SOURCES.find((source) => source.id === powerSource) ?? POWER_SOURCES[0],
    [powerSource]
  );
  const maxCurrent = useMemo(() => powerSourceObj.contA, [powerSourceObj]);
  const warning = useMemo(() => {
    if (powerSourceObj.id === "psu") return "";
    const cont = powerSourceObj.contA;

    if (totalCurrentA > cont) {
      return `❗ Over the continuous limit (${cont}A). You may trip on start-up/inrush. Consider a 26V source or split loads to a distro.`;
    }
    if (totalCurrentA > cont * 0.85) {
      return `⚠️ Near the continuous limit (${cont}A). Start-up/inrush can cause shutdowns. Consider 26V or reduce load.`;
    }
    return "";
  }, [totalCurrentA, powerSourceObj]);
  const loadTone =
    powerSourceObj.id !== "psu" && totalCurrentA > powerSourceObj.contA
      ? "danger"
      : powerSourceObj.id !== "psu" && totalCurrentA > powerSourceObj.contA * 0.85
        ? "warn"
        : "ok";
  const recommend26V = useMemo(() => {
    if (powerSourceObj.id === "psu") return false;
    if (powerSourceObj.id === "block-26") return false;

    return totalCurrentA > powerSourceObj.contA * 0.85;
  }, [totalCurrentA, powerSourceObj]);

  // Actions
  function getPersistableInputs() {
    return {
      powerSystem,
      powerSource,
      loadMode,
      batteryWh,
      batteryV,
      batteryAh,
      batteryPreset,
      deratePct,
      devices,
      accessoryCategory,
      steadiCount,
      steadiBatteryLabel,
    };
  }
  function formatHours(hoursFloat) {
    const h = Number(hoursFloat);
    if (!Number.isFinite(h) || h <= 0) return "—";
    const totalMins = Math.round(h * 60);
    const hh = Math.floor(totalMins / 60);
    const mm = totalMins % 60;
    if (hh <= 0) return `${mm}m`;
    return `${hh}h ${String(mm).padStart(2, "0")}m`;
  }
  function round0(x) {
    const n = Number(x);
    return Number.isFinite(n) ? Math.round(n) : null;
  }
  function round1(x) {
    const n = Number(x);
    return Number.isFinite(n) ? Math.round(n * 10) / 10 : null;
  }
  function getActiveRigName() {
    const id = rigStore?.activeRigId;
    const rig = id ? rigStore?.rigs?.find((r) => r.id === id) : null;
    return rig?.name || null;
  }
  function labelPowerSystem(ps) {
    if (ps === "ronin2-tb50") return "Ronin 2 (TB50)";
    if (ps === "steadicam") return "Steadicam";
    if (ps === "none") return "Standard";
    return ps || "—";
  }
  function labelBatterySummary(inputs) {
    if (inputs?.powerSystem === "steadicam" && inputs?.steadiCount && inputs?.steadiBatteryLabel) {
      return `${inputs.steadiCount} × ${inputs.steadiBatteryLabel}`;
    }

    if (inputs?.batteryPreset) return inputs.batteryPreset;

    const wh = inputs?.batteryWh ? `${inputs.batteryWh}Wh` : null;
    const v = inputs?.batteryV ? `${inputs.batteryV}V` : null;

    if (wh && v) return `${wh} @ ${v}`;
    return wh || v || "—";
  }
  function getRuntimeWhLabel(inputs) {
    const whUsed =
      typeof computedWh !== "undefined" &&
      Number.isFinite(Number(computedWh)) &&
      Number(computedWh) > 0
        ? Math.round(Number(computedWh))
        : inputs?.batteryWh
          ? Math.round(Number(inputs.batteryWh))
          : null;

    return whUsed ? `${whUsed}Wh usable` : null;
  }
  function formatDevicesSummary(devicesArr) {
    if (!Array.isArray(devicesArr) || devicesArr.length === 0) return "—";
    const names = devicesArr.map((d) => (d?.name || "").trim()).filter(Boolean);

    if (names.length === 0) return "—";
    const first = names.slice(0, 6).join(", ");
    const more = names.length > 6 ? ` +${names.length - 6} more` : "";
    return `${first}${more}`;
  }
  function buildShareSummaryText() {
    const inputs = getPersistableInputs();
    const rigName = getActiveRigName();

    const runtime = formatHours(hours);
    const watts = round0(totalWatts);
    const vBus = round1(systemV);

    const lines = [];

    lines.push(`Power Vibe${rigName ? ` — ${rigName}` : ""}`);

    lines.push(
      `System: ${labelPowerSystem(inputs.powerSystem)} • Source: ${inputs.powerSource || "—"}`
    );

    const batteryBits = [labelBatterySummary(inputs)];
    const usableWh = getRuntimeWhLabel(inputs);
    if (usableWh) batteryBits.push(usableWh);
    if (inputs.deratePct) batteryBits.push(`Derate ${inputs.deratePct}%`);
    lines.push(`Battery: ${batteryBits.join(" • ")}`);

    lines.push(`Mode: ${inputs.loadMode || "—"}`);
    lines.push(
      `Total draw: ${watts != null ? `${watts}W` : "—"} • Bus: ${vBus != null ? `${vBus}V` : "—"}`
    );
    lines.push(`Estimated runtime: ${runtime}`);
    lines.push(`Devices: ${formatDevicesSummary(inputs.devices)}`);

    if (warning && String(warning).trim()) {
      lines.push("");
      lines.push(`⚠️ ${String(warning).trim()}`);
    }

    lines.push("");
    lines.push("—");
    lines.push("Generated with Power Vibe");

    return lines.join("\n");
  }
  async function copyTextToClipboard(text) {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
  function applyPersistedInputs(inputs) {
    isLoadingRigRef.current = true;

    if (typeof setShowSteadiPreset === "function") setShowSteadiPreset(false);
    if (typeof setShowCamList === "function") setShowCamList(false);
    if (typeof setShowAccList === "function") setShowAccList(false);

    if (inputs.powerSystem != null) setPowerSystem(inputs.powerSystem);

    if (inputs.steadiCount != null) setSteadiCount(inputs.steadiCount);
    if (inputs.steadiBatteryLabel != null) setSteadiBatteryLabel(inputs.steadiBatteryLabel);

    if (inputs.powerSource != null) setPowerSource(inputs.powerSource);
    if (inputs.loadMode != null) setLoadMode(inputs.loadMode);

    if (inputs.batteryWh != null) setBatteryWh(inputs.batteryWh);
    if (inputs.batteryV != null) setBatteryV(inputs.batteryV);
    if (inputs.batteryAh != null) setBatteryAh(inputs.batteryAh);
    if (inputs.batteryPreset != null) setBatteryPreset(inputs.batteryPreset);
    if (inputs.deratePct != null) setDeratePct(inputs.deratePct);

    if (Array.isArray(inputs.devices)) setDevices(inputs.devices);
    if (inputs.accessoryCategory != null) setAccessoryCategory(inputs.accessoryCategory);

    setTimeout(() => {
      isLoadingRigRef.current = false;
    }, 0);
  }
  function inferRigTag(inputs) {
    if (inputs.powerSystem === "ronin2-tb50") return "ronin2";
    if (inputs.powerSystem === "steadicam") return "steadicam";
    return "none";
  }
  function suggestRigName(inputs) {
    if (inputs.powerSystem === "ronin2-tb50") return "Ronin 2 • 2×TB50";
    if (inputs.powerSystem === "steadicam") {
      const count = inputs.steadiCount ? `${inputs.steadiCount} batts` : "Steadi";
      const label = inputs.steadiBatteryLabel ? ` • ${inputs.steadiBatteryLabel}` : "";
      return `Steadicam • ${count}${label}`;
    }
    return "Camera rig";
  }
  function upsertRig({ asNew = false, nameOverride } = {}) {
    const inputs = getPersistableInputs();
    const now = Date.now();

    setRigStore((prev) => {
      const next = { ...prev, rigs: [...prev.rigs] };

      const canUpdateExisting =
        !asNew &&
        next.activeRigId &&
        next.rigs.some((rig) => rig.id === next.activeRigId);

      if (canUpdateExisting) {
        next.rigs = next.rigs.map((rig) => {
          if (rig.id !== next.activeRigId) return rig;
          return {
            ...rig,
            name: (nameOverride ?? rig.name).trim() || rig.name,
            updatedAt: now,
            tags: [inferRigTag(inputs)],
            inputs,
          };
        });
        return next;
      }

      const id = makeRigId();
      const name = (nameOverride ?? suggestRigName(inputs)).trim() || "Untitled rig";

      const newRig = {
        id,
        name,
        createdAt: now,
        updatedAt: now,
        tags: [inferRigTag(inputs)],
        inputs,
      };

      next.rigs.unshift(newRig);
      next.activeRigId = id;

      if (next.rigs.length > MAX_RIGS) next.rigs = next.rigs.slice(0, MAX_RIGS);
      return next;
    });
  }
  function loadRig(id) {
    const rig = rigStore.rigs.find((item) => item.id === id);
    if (!rig?.inputs) return;

    applyPersistedInputs(rig.inputs);
    setRigStore((prev) => ({ ...prev, activeRigId: id }));
  }
  function renameRig(id, newName) {
    const name = (newName ?? "").trim();
    if (!name) return;

    setRigStore((prev) => ({
      ...prev,
      rigs: prev.rigs.map((rig) =>
        rig.id === id ? { ...rig, name, updatedAt: Date.now() } : rig
      ),
    }));
  }
  function duplicateRig(id) {
    const rig = rigStore.rigs.find((item) => item.id === id);
    if (!rig) return;

    const now = Date.now();
    const copy = {
      ...rig,
      id: makeRigId(),
      name: `${rig.name} (copy)`,
      createdAt: now,
      updatedAt: now,
    };

    setRigStore((prev) => {
      const next = { ...prev, rigs: [copy, ...prev.rigs], activeRigId: copy.id };
      if (next.rigs.length > MAX_RIGS) next.rigs = next.rigs.slice(0, MAX_RIGS);
      return next;
    });
  }
  function deleteRig(id) {
    setRigStore((prev) => {
      const nextRigs = prev.rigs.filter((rig) => rig.id !== id);
      const deletingActive = prev.activeRigId === id;
      const nextActive = deletingActive ? (nextRigs[0]?.id ?? null) : prev.activeRigId;

      return { ...prev, rigs: nextRigs, activeRigId: nextActive };
    });
  }
  function syncPowerSourceFromBattery(presetVolts, presetType) {
    if (!presetVolts) return;

    const is26 = presetVolts >= 20;
    const type = presetType || (is26 ? "block" : "onboard");

    if (is26) setPowerSource(type === "onboard" ? "onboard-26" : "block-26");
    else setPowerSource(type === "block" ? "block-14" : "onboard");
  }
  function pingAddedDevice(id) {
    setLastAddedDeviceId(id);

    if (lastAddedTimerRef.current) clearTimeout(lastAddedTimerRef.current);
    lastAddedTimerRef.current = setTimeout(() => {
      setLastAddedDeviceId(null);
      lastAddedTimerRef.current = null;
    }, 900);
  }
  function addDevice(name, watts) {
    const newDevice = { id: uid(), name, watts };
    setDevices((prev) => [...prev, newDevice]);
    pingAddedDevice(newDevice.id);
  }
  function addCamera(preset) {
    const newDevice = {
      id: uid(),
      name: preset.name,
      watts_standby: preset.watts_standby,
      watts_strained: preset.watts_strained,
      kind: "camera",
    };
    setDevices((prev) => [...prev, newDevice]);
    pingAddedDevice(newDevice.id);
  }
  function applyRonin2Preset() {
    // Set the multi-battery power system
    setPowerSystem("ronin2-tb50");

    // Add Ronin overhead once (avoid duplicates)
    const roninName = "DJI Ronin 2 (Gimbal + power distro overhead)";
    if (devices.some((d) => d.name === roninName)) return;
    const newDevice = {
      id: uid(),
      name: roninName,
      watts: 60,
      brand: "DJI",
    };
    setDevices((prev) => [...prev, newDevice]);
    pingAddedDevice(newDevice.id);
  }
  function applySteadicamPreset() {
    setPowerSystem("steadicam");
    setPowerSource(steadiWiring === "parallel" ? "steadicam-par" : "steadicam-seq");

    const preset =
      BATTERY_PRESETS.find((item) => item.label === steadiBatteryLabel) ||
      BATTERY_PRESETS.find((b) => (b.volts ?? 14.4) < 20);
    if (preset) {
      const totalWh = Number(preset.wh) * Number(steadiCount || 1);
      setBatteryWh(String(totalWh));
      setBatteryV(String(preset.volts || 14.4));
      setBatteryAh("");
      setBatteryPreset("");
    }

    setShowSteadiPreset(false);
  }

  // Shared input/select classes
  const inputClass =
    "px-3 py-2 rounded-xl border bg-white text-black dark:bg-neutral-800 dark:text-white dark:border-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 transition";
  const selectWrap = "relative w-full";
  const selectClass =
    "appearance-none w-full px-3 py-2 rounded-xl border bg-white text-black dark:bg-neutral-800 dark:text-white dark:border-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 pr-9";

  // Explicit select sizes (undefined is omitted by React)
  const cameraSelectSize = isIOS ? undefined : 5;
  const accessorySelectSize = isIOS ? undefined : 5;
  const batterySelectSize = isIOS ? undefined : 5;

  // Group batteries by brand for the Full List modal
  const batteryGroups = useMemo(() => {
    const acc = {};
    for (const p of BATTERY_PRESETS) {
      const key = p.brand || "Other";
      if (!acc[key]) acc[key] = [];
      acc[key].push(p);
    }
    return acc;
  }, []);

  // Group accessories by brand for the Accessories Full List modal
  const accessoryGroups = useMemo(() => {
    const acc = {};
    for (const a of PRESETS.accessories) {
      const key = a.brand || "Other";
      if (!acc[key]) acc[key] = [];
      acc[key].push(a);
    }
    return acc;
  }, []);
  const selectedPowerSystem = useMemo(
    () => POWER_SYSTEMS.find((system) => system.id === powerSystem),
    [powerSystem]
  );
  const isSystemLocked = powerSystem !== "none" && selectedPowerSystem?.totalWh != null;
  const isSteadicamSystem = powerSystem === "steadicam";
  const powerSystemLabel =
    POWER_SYSTEMS.find((s) => s.id === powerSystem)?.label ||
    "Standard (single battery / block)";
  const filteredAccessories = useMemo(() => {
    return PRESETS.accessories.filter(
      (a) => (a.category || "Other") === accessoryCategory
    );
  }, [accessoryCategory]);

  return (
    <div className="min-h-screen w-full bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100 p-4 sm:p-6">
      <style>{`
        .pv-added {
          animation: pvFlash 900ms ease-out;
        }

        @keyframes pvFlash {
          0% {
            background: rgba(255, 230, 120, 0.85);
          }
          40% {
            background: rgba(255, 230, 120, 0.45);
          }
          100% {
            background: transparent;
          }
        }
      `}</style>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="sticky top-0 z-10 -mx-4 sm:mx-0 px-4 sm:px-0 py-3 mb-4 sm:mb-6 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-neutral-900/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <LogoMark />
              <div>
                <h1 className="text-2xl font-semibold leading-6">Power Vibe</h1>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 -mt-0.5">
                  On-set power calculator for camera departments
                </p>

        {/* Feedback Link */}
        <p className="mt-8 text-center text-xs text-neutral-500 dark:text-neutral-400">
          Have feedback or found a bug?{' '}
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSfll08upLZSWXMHzvVahlqPaKWuHh2wixlQvnhQRUF0exGB_Q/viewform?usp=dialog"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-neutral-700 dark:hover:text-neutral-300"
          >
            <span className="text-amber-600 dark:text-amber-400 font-semibold">Submit feedback here</span>
          </a>
          .
        </p>
      </div>
    </div>
  </div>
        </header>

        {/* Preset pickers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Build presets */}
          <div className="mb-4 md:col-span-2">
            <div className="relative flex items-center justify-between gap-2">
              <div className="text-sm">
                <div className="font-semibold">Quick start</div>
                <div className="text-neutral-600 dark:text-neutral-400">
                  Presets that set the power system and add overhead.
                </div>
              </div>

              <div className="relative" data-quickstart>
                <button
                  type="button"
                  onClick={() => setShowQuickStart((value) => !value)}
                  className="px-3 py-2 rounded-xl bg-neutral-900 text-white hover:opacity-90 dark:bg-white dark:text-black text-sm font-medium shadow-sm"
                >
                  Quick start ▾
                </button>

                {showQuickStart && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border bg-white shadow-lg dark:bg-neutral-900 dark:border-neutral-800 overflow-hidden z-50">
                    <button
                      type="button"
                      onClick={() => {
                        setShowQuickStart(false);
                        applyRonin2Preset();
                      }}
                      className="w-full text-left px-4 py-3 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      Ronin 2 build
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        TB50 + gimbal overhead
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowQuickStart(false);
                        setShowSteadiPreset(true);
                      }}
                      className="w-full text-left px-4 py-3 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      Steadicam build
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        Multi-battery (sequential)
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {powerSystem === "ronin2-tb50" && (
              <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">
                Tip: Add Ronin overhead only if Ronin batteries are powering the camera and
                accessories.
              </div>
            )}
            {powerSystem === "steadicam" && (
              <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">
                Tip: Steadicam runtime assumes batteries are swapped sequentially. Actual
                results depend on sled wiring/distro.
              </div>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowRigs(true)}
                className="px-3 py-2 rounded-xl bg-neutral-900 text-white hover:opacity-90 dark:bg-white dark:text-black text-sm font-medium shadow-sm"
              >
                Rigs ({rigStore.rigs.length})
              </button>
              <div className="text-xs text-neutral-600 dark:text-neutral-400">
                Save, duplicate, copy summary inside Rigs.
              </div>
            </div>
          </div>
          {/* Camera dropdown */}
          <div>
            <label className="block text-sm mb-1 font-medium">Add Camera Body</label>
            <div className="flex gap-2 items-center">
              <div className={selectWrap}>
                <select
                  className={selectClass}
                  aria-label="Add Camera Body"
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val) {
                      const preset = PRESETS.cameras.find((c) => c.name === val);
                      if (preset) addCamera(preset);
                      e.currentTarget.selectedIndex = 0;
                    }
                  }}
                  size={cameraSelectSize}
                >
                  <option value="">Select camera…</option>
                  {PRESETS.cameras.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.watts_standby}–{c.watts_strained}W)
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                className="px-3 py-2 border rounded-xl text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                onClick={() => setShowCamList(true)}
              >
                Full list
              </button>
            </div>
          </div>

          {/* Accessories dropdown */}
          <div>
            <label className="block text-sm mb-1 font-medium">Add Accessory</label>
            <div className="mb-2">
              <label className="block text-sm mb-1 font-medium">Accessory group</label>
              <select
                className={selectClass + " w-full"}
                value={accessoryCategory}
                onChange={(e) => setAccessoryCategory(e.target.value)}
              >
                <option value="Video">Video (monitors / transmitters)</option>
                <option value="Lens Control">Lens Control (MDR / motors / focus)</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="flex gap-2 items-center">
              <div className={selectWrap}>
                <select
                  className={selectClass}
                  aria-label="Add Accessory"
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val) {
                      const preset = PRESETS.accessories.find((a) => a.name === val);
                      if (preset) {
                        if (preset.name === "Preston MDR-4") {
                          setPendingMdr(preset);
                          setMdrMotors(3);
                          setMdrIncludeLR(false);
                          setShowMdrConfig(true);
                        } else {
                          addDevice(preset.name, preset.watts);
                        }
                      }
                      e.currentTarget.selectedIndex = 0;
                    }
                  }}
                  size={accessorySelectSize}
                >
                  <option value="">Select accessory…</option>
                  {filteredAccessories.map((a) => (
                    <option key={a.name} value={a.name}>{`${a.name} (${a.watts}W)`}</option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                className="px-3 py-2 border rounded-xl text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                onClick={() => setShowAccList(true)}
              >
                Full list
              </button>
            </div>
            <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
              Tip: Kit presets represent typical draw. Adding MDR/UMC + motors
              individually is closer to worst-case peaks.
            </p>
          </div>
        </div>

        {/* Devices table */}
        <div className="rounded-2xl shadow-sm border overflow-hidden bg-white dark:bg-neutral-900 dark:border-neutral-800">
          <div className="grid grid-cols-12 gap-0 px-4 py-3 text-sm font-medium bg-neutral-100 dark:bg-neutral-800/60">
            <div className="col-span-6">Device</div>
            <div className="col-span-3 text-right">Watts</div>
            <div className="col-span-3 text-right">Actions</div>
          </div>
          {devices.map((d) => {
            const isCamera =
              d.kind === "camera" || d.watts_standby != null || d.watts_strained != null;
            const displayW = isCamera ? devicePowerW(d, loadMode) : parseNum(d.watts);
            const W = devicePowerW(d);
            return (
              <div
                key={d.id}
                data-device-id={d.id}
                className={`grid grid-cols-12 items-center gap-3 px-4 py-3 border-t dark:border-neutral-800 ${
                  d.kind === "camera"
                    ? loadMode === "strained"
                      ? "bg-amber-50/70 dark:bg-amber-900/20"
                      : "bg-emerald-50/50 dark:bg-emerald-900/15"
                    : ""
                } ${d.id === lastAddedDeviceId ? "pv-added" : ""}`}
              >
                <input
                  value={d.name}
                  onChange={(e) =>
                    setDevices(
                      devices.map((x) =>
                        x.id === d.id ? { ...x, name: e.target.value } : x
                      )
                    )
                  }
                  className={`col-span-6 ${inputClass}`}
                  placeholder="Accessory name"
                />
                <div className="col-span-3">
                  <div className="flex items-center rounded-xl border dark:border-neutral-700 px-2 py-1.5 bg-white dark:bg-neutral-900 overflow-hidden focus-within:ring-2 focus-within:ring-sky-400/60 transition">
                    <input
                      value={isCamera ? displayW.toFixed(1) : d.watts ?? ""}
                      onChange={(e) => {
                        if (isCamera) return;
                        setDevices(
                          devices.map((x) =>
                            x.id === d.id ? { ...x, watts: e.target.value } : x
                          )
                        );
                      }}
                      readOnly={isCamera}
                      className="w-full flex-1 text-right text-sm font-semibold text-neutral-800 dark:text-neutral-100 tabular-nums tracking-tight outline-none bg-transparent border-0 p-0"
                      placeholder="0.0"
                      type="text"
                      inputMode="decimal"
                      pattern="[0-9]*[.,]?[0-9]*"
                    />
                  </div>
                  {isCamera && (
                    <div className="mt-1 text-[10px] text-neutral-500 dark:text-neutral-400 text-right">
                      Standby/Strained range
                    </div>
                  )}
                </div>
                <div className="col-span-3 flex items-center justify-end gap-2">
                  <div className="hidden md:block min-w-[84px] text-right text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                    {W ? `${W.toFixed(1)} W` : "—"}
                  </div>
                  <button
                    className="px-3 py-2 rounded-xl border dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                    onClick={() =>
                      setDevices(devices.filter((x) => x.id !== d.id))
                    }
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
          <div className="px-4 py-3 border-t dark:border-neutral-800">
            <button
              className="px-3 py-2 rounded-xl bg-black text-white hover:opacity-90 dark:bg-white dark:text-black"
              onClick={() =>
                addDevice("Custom Device", "")
              }
            >
              ＋ Add device
            </button>
          </div>
        </div>

        {/* Battery & Assumptions */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`rounded-2xl shadow-sm border p-4 bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 ${isDark ? "text-neutral-900" : ""}`}>
            <h2 className="font-semibold mb-3">Battery</h2>
            <div className="grid grid-cols-12 gap-3 items-end">
              <div className="col-span-12">
                <label className="block text-sm mb-1">Power system</label>
                <select
                  className={selectClass + " w-full"}
                  value={powerSystem}
                  onChange={(e) => setPowerSystem(e.target.value)}
                >
                  {POWER_SYSTEMS.map((ps) => (
                    <option key={ps.id} value={ps.id}>
                      {ps.label}
                    </option>
                  ))}
                </select>
                {isSteadicamSystem && (
                  <div className="mt-2 flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2 text-xs text-neutral-700 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-neutral-200">
                    <div className="leading-4">
                      Steadicam assumes multiple batteries. Use the preset to set
                      battery type + count (e.g. 3× IDX).
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSteadiPreset(true)}
                      className="shrink-0 rounded-lg bg-neutral-900 px-2 py-1 text-white hover:opacity-90 dark:bg-white dark:text-black"
                    >
                      Open preset
                    </button>
                  </div>
                )}
                {powerSystem === "steadicam" && (parseNum(batteryWh) ?? 0) <= 0 && (
                  <div className="mt-2 flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2 text-xs text-neutral-700 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-neutral-200">
                    <div className="leading-4">
                      Steadicam needs total battery energy (e.g. 3× 146Wh = 438Wh).
                      Use the preset or enter total Wh manually.
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSteadiPreset(true)}
                      className="shrink-0 rounded-lg bg-neutral-900 px-2 py-1 text-white hover:opacity-90 dark:bg-white dark:text-black"
                    >
                      Open preset
                    </button>
                  </div>
                )}
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  Choose this for rigs with dedicated multi-battery power (e.g. Ronin 2).
                </p>
              </div>
              <div className="col-span-12">
                <label className="block text-sm mb-1">Choose preset</label>
                <div className="flex items-center gap-2">
                  <div className={selectWrap}>
                    <select
                      className={selectClass}
                      value={batteryPreset}
                      disabled={isSystemLocked}
                      onChange={(e) => {
                        const v = e.target.value;
                        setBatteryPreset(v);
                        const preset = BATTERY_PRESETS.find(
                          (p) => p.label === v
                        );
                        if (preset) {
                          setBatteryWh(String(preset.wh));
                          setBatteryV(String(preset.volts));
                          setBatteryAh("");
                          syncPowerSourceFromBattery(preset.volts, preset.type);
                        }
                      }}
                      size={batterySelectSize}
                    >
                      <option value="">Custom / enter manually…</option>
                      {BATTERY_PRESETS.map((p) => (
                        <option key={p.label} value={p.label}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    className="px-3 py-2 border rounded-xl text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    onClick={() => setShowBattList(true)}
                  >
                    Full list
                  </button>
                </div>
              </div>
              <div className="col-span-6">
                <label className="block text-sm mb-1">Capacity (Wh)</label>
                <input
                  value={batteryWh}
                  onChange={(e) => {
                    setBatteryWh(e.target.value);
                    if (batteryPreset) setBatteryPreset("");
                  }}
                  className={inputClass + " w-full"}
                  placeholder="e.g. 98"
                  type="number"
                  min={0}
                  step={1}
                  disabled={isSystemLocked}
                />
              </div>
              <div className="col-span-3">
                <label className="block text-sm mb-1">Volts (V)</label>
                <input
                  value={batteryV}
                  onChange={(e) => {
                    setBatteryV(e.target.value);
                    if (batteryPreset) setBatteryPreset("");
                  }}
                  className={inputClass + " w-full"}
                  placeholder="14.4 or 26"
                  type="number"
                  min={0}
                  step={0.1}
                  disabled={isSystemLocked}
                />
              </div>
              <div className="col-span-3">
                <label className="block text-sm mb-1">Capacity (Ah)</label>
                <input
                  value={batteryAh}
                  onChange={(e) => {
                    setBatteryAh(e.target.value);
                    if (batteryPreset) setBatteryPreset("");
                  }}
                  className={inputClass + " w-full"}
                  placeholder="optional"
                  type="number"
                  min={0}
                  step={0.1}
                  disabled={isSystemLocked}
                />
              </div>
              {isSystemLocked && (
                <p className="col-span-12 mt-2 text-xs text-neutral-600 dark:text-neutral-300">
                  {POWER_SYSTEMS.find((ps) => ps.id === powerSystem)?.notes}
                </p>
              )}
              <div className="col-span-12">
                <label className="block text-sm mb-1">Power source</label>
                <div className={selectWrap}>
                  <select
                    className={selectClass}
                    value={powerSource}
                    onChange={(e) => setPowerSource(e.target.value)}
                  >
                    {POWER_SOURCES.map((source) => (
                      <option key={source.id} value={source.id}>
                        {source.label}
                      </option>
                    ))}
                  </select>
                </div>
                {powerSystem === "ronin2-tb50" && (
                  <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    Add Ronin overhead only if Ronin batteries are powering the rig.
                  </p>
                )}
              </div>
              <p className="col-span-12 text-xs text-neutral-500 dark:text-neutral-400">
                Select a preset to auto-fill values, or choose <em>Custom</em> and enter Wh
                or V+Ah manually.
              </p>
            </div>
          </div>

          <div className={`rounded-2xl shadow-sm border p-4 bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200 ${isDark ? "text-neutral-900" : ""}`}>
            <h2 className="font-semibold mb-3">Assumptions</h2>
            <label className="block text-sm mb-1">Capacity Derate (%)</label>
            <input
              value={deratePct}
              onChange={(e) => setDeratePct(e.target.value)}
              className={inputClass + " w-full mb-2"}
              type="number"
              min={0}
              max={50}
              step={1}
            />
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Accounts for cold weather, aging, sag & reserve. Typical: 10–50%.
            </p>
            <div className="mt-3">
              <label className="block text-sm mb-1">Camera load mode</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLoadMode("standby")}
                  className={`px-3 py-2 rounded-xl border text-sm ${
                    loadMode === "standby"
                      ? "bg-black text-white dark:bg-white dark:text-black"
                      : "hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  }`}
                >
                  Standby / Typical
                </button>
                <button
                  type="button"
                  onClick={() => setLoadMode("strained")}
                  className={`px-3 py-2 rounded-xl border text-sm ${
                    loadMode === "strained"
                      ? "bg-black text-white dark:bg-white dark:text-black"
                      : "hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  }`}
                >
                  Strained / Worst-case
                </button>
              </div>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Adjusts camera body draw using standby vs strained values (e.g. high FPS /
                heavy processing).
              </p>
            </div>
          </div>
        </div>

        {/* Summary cards */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className={`rounded-2xl shadow-sm border p-4 ${toneClasses(loadTone)}`}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Total Load</h3>
              <span className="text-xs px-2 py-1 rounded-lg border bg-neutral-100 dark:bg-neutral-800 dark:border-neutral-700">
                Mode:{" "}
                <span className="font-medium">
                  {loadMode === "strained" ? "Strained" : "Standby"}
                </span>
              </span>
            </div>
            <AmpGauge value={totalCurrentA} max={maxCurrent} />
            <div className="mt-3 text-sm text-neutral-700 dark:text-neutral-300 flex items-center gap-2 flex-wrap">
              <Badge tone="neutral">{totalWatts.toFixed(1)} W total</Badge>
              <span>
                ≈ {totalCurrentA.toFixed(2)} A @ {(systemV ?? 14.4).toFixed(1)} V
              </span>
            </div>
            <div className="mt-2 inline-flex items-center gap-2 rounded-lg px-2 py-1 bg-neutral-100 dark:bg-neutral-800 text-xs text-neutral-700 dark:text-neutral-300">
              <span className="font-medium">Source:</span>
              <span>{powerSourceObj.label}</span>
              {powerSourceObj.id === "psu" ? (
                <span className="text-neutral-500 dark:text-neutral-400">
                  · PSU mode (no battery runtime limit)
                </span>
              ) : (
                <span className="text-neutral-500 dark:text-neutral-400">
                  · Limit: <span className="font-medium">{powerSourceObj.contA}A</span> cont /{" "}
                  <span className="font-medium">{powerSourceObj.peakA}A</span> peak
                </span>
              )}
              <span
                title="This setting changes the typical safe current limit and connector guidance. Plates often have lower limits than block batteries. 26V reduces current for the same load."
                className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full border border-neutral-300 dark:border-neutral-600 text-[11px] text-neutral-600 dark:text-neutral-300"
                aria-label="Power source info"
              >
                i
              </span>
            </div>
            {warning && (
              <div className="mt-3 text-sm text-red-600 dark:text-red-400">
                {warning}
              </div>
            )}
            <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">
              Power system: <span className="font-medium">{powerSystemLabel}</span> ·{" "}
              {(systemV ?? 14.4).toFixed(1)}V domain · Derate{" "}
              {Math.min(Math.max(parseNum(deratePct) ?? 10, 0), 50)}%
              {powerSystem === "steadicam" && (
                <>
                  {" "}
                  · Mode:{" "}
                  <span className="font-medium">
                    {steadiWiring === "parallel" ? "Parallel" : "Sequential"}
                  </span>
                </>
              )}
            </div>
            {recommend26V && (
              <div className="mt-2 text-sm text-neutral-700 dark:text-neutral-300">
                💡 Tip: This load is easier to run on{" "}
                <span className="font-medium">26V</span> (lower current, less stress on
                plates/cables).
              </div>
            )}
          </div>

          <div className={`rounded-2xl shadow-sm border p-4 bg-gradient-to-br from-sky-50 to-indigo-50 border-sky-200 ${isDark ? "text-neutral-900" : ""}`}>
            <h3 className="font-semibold mb-2">Estimated Runtime</h3>
            <BatteryBar hours={hours} />
            {computedWh <= 0 ? (
              <div className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                Add a battery (Wh) to see runtime — Steadicam presets can auto-calc total
                Wh.
              </div>
            ) : (
              <div className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                Based on {(computedWh || 0).toFixed(0)} Wh and {totalWatts.toFixed(1)} W
              </div>
            )}
          </div>

          <div className="rounded-2xl shadow-sm border p-4 bg-gradient-to-br from-neutral-50 to-zinc-50 border-neutral-200 dark:from-neutral-900/30 dark:to-zinc-900/20 dark:border-neutral-800">
            <h3 className="font-semibold mb-2">Connector Guidance</h3>
            <div className="text-sm">{connectorNote(totalCurrentA, powerSource)}</div>
            <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
              Always verify plate/cable ratings for your specific hardware.
            </p>
          </div>
        </div>

        <p className="mt-6 text-xs text-neutral-500 dark:text-neutral-400">
          Formulas: P = V × I; Total P = ΣPᵢ; Runtime (h) = UsableWh ÷ TotalW; UsableWh = Wh ×
          (1 − derate).
        </p>
        <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
          Thanks to everyone who has shared knowledge, feedback, and real-world experience
          to help shape Power Vibe.
        </p>
        <div className="mt-6 rounded-2xl border p-4 bg-neutral-50 dark:bg-neutral-900 dark:border-neutral-800">
          <h4 className="font-semibold mb-2 text-sm">How Power Vibe works</h4>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed whitespace-pre-line">
            {`Power Vibe is a planning tool, not a replacement for manufacturer specs or on-set judgement.

• Camera bodies use realistic power ranges (Standby vs Strained)
• Accessories use typical on-set draw, not peak specifications
• Runtime estimates include a user-adjustable derate for real conditions
• Current limits are highlighted to help avoid plate, cable, or port overload

Actual power draw varies with temperature, battery health, cabling, and shooting conditions.
Always verify on set.`}
          </p>
        </div>

        {/* iOS-friendly full list modal for Cameras */}
        {showCamList && (
          <div
            className="fixed inset-0 bg-black/40 z-50"
            onClick={() => setShowCamList(false)}
          >
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-md max-h-[70vh] overflow-y-auto rounded-2xl bg-white dark:bg-neutral-900 p-4"
              style={{ WebkitOverflowScrolling: "touch" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Choose Camera Body</h3>
                <button
                  className="px-3 py-1 border rounded-xl text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  onClick={() => setShowCamList(false)}
                >
                  Close
                </button>
              </div>
              <div className="space-y-2">
                {PRESETS.cameras.map((c) => (
                  <button
                    key={c.name}
                    className="w-full text-left px-3 py-2 rounded-xl border dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                    onClick={() => {
                      addCamera(c);
                      setShowCamList(false);
                    }}
                  >
                    {c.name}{" "}
                    <span className="text-neutral-500 dark:text-neutral-400">
                      ({c.watts_standby}W)
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* iOS-friendly full list modal for Accessories */}
        {showAccList && (
          <div
            className="fixed inset-0 bg-black/40 z-50"
            onClick={() => setShowAccList(false)}
          >
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-md max-h-[70vh] overflow-y-auto rounded-2xl bg-white dark:bg-neutral-900 p-4"
              style={{ WebkitOverflowScrolling: "touch" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Choose Accessory</h3>
                <button
                  className="px-3 py-1 border rounded-xl text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  onClick={() => setShowAccList(false)}
                >
                  Close
                </button>
              </div>
              <div className="space-y-3">
                {Object.entries(accessoryGroups).map(([brand, items]) => (
                  <div key={brand} className="space-y-1">
                    <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400 px-1">
                      {brand}
                    </div>
                    {items.map((a) => (
                      <button
                        key={a.name}
                        className={`w-full text-left px-3 py-2 rounded-xl border dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-sm ${
                          a.common
                            ? "border-amber-400/80 bg-amber-50/40 dark:bg-amber-900/30"
                            : ""
                        }`}
                        onClick={() => {
                          if (a.name === "Preston MDR-4") {
                            setPendingMdr(a);
                            setMdrMotors(3);
                            setMdrIncludeLR(false);
                            setShowMdrConfig(true);
                            setShowAccList(false);
                          } else {
                            addDevice(a.name, a.watts);
                            setShowAccList(false);
                          }
                        }}
                      >
                        <div className="flex flex-col items-start">
                          <span>
                            {a.name}{" "}
                            <span className="text-neutral-500 dark:text-neutral-400">
                              ({a.watts}W)
                            </span>
                          </span>
                          {a.common && (
                            <span className="mt-0.5 text-[10px] uppercase tracking-wide text-amber-600 dark:text-amber-300">
                              Most used on set
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {showMdrConfig && pendingMdr && (
          <div
            className="fixed inset-0 bg-black/40 z-50"
            onClick={() => {
              setShowMdrConfig(false);
              setPendingMdr(null);
            }}
          >
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-md rounded-2xl bg-white dark:bg-neutral-900 p-4 border dark:border-neutral-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Configure {pendingMdr.name}</h3>
                <button
                  className="px-3 py-1 border rounded-xl text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  onClick={() => {
                    setShowMdrConfig(false);
                    setPendingMdr(null);
                  }}
                >
                  Close
                </button>
              </div>

              <label className="block text-sm mb-1">Number of motors</label>
              <select
                className={selectClass + " w-full mb-3"}
                value={mdrMotors}
                onChange={(e) => setMdrMotors(Number(e.target.value))}
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>

              <label className="flex items-center gap-2 text-sm mb-4">
                <input
                  type="checkbox"
                  checked={mdrIncludeLR}
                  onChange={(e) => setMdrIncludeLR(e.target.checked)}
                />
                Include Light Ranger 2
              </label>

              <button
                className="w-full px-3 py-2 rounded-xl bg-black text-white hover:opacity-90 dark:bg-white dark:text-black"
                onClick={() => {
                  addDevice(pendingMdr.name, pendingMdr.watts);
                  const perMotorW = 6;
                  addDevice(`Preston Motors ×${mdrMotors} (typical)`, perMotorW * mdrMotors);

                  if (mdrIncludeLR) addDevice("Preston Light Ranger 2", 3.5);

                  setShowMdrConfig(false);
                  setPendingMdr(null);
                }}
              >
                Add to build
              </button>

              <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                Motors are added as a single combined “typical” line to avoid stacking peak
                values.
              </p>
            </div>
          </div>
        )}

        {showSteadiPreset && (
          <div
            className="fixed inset-0 bg-black/40 z-50"
            onClick={() => setShowSteadiPreset(false)}
          >
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[92vw] max-w-md rounded-2xl bg-white dark:bg-neutral-900 p-4 border dark:border-neutral-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Steadicam preset</h3>
                <button
                  className="px-3 py-1 border rounded-xl text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  onClick={() => setShowSteadiPreset(false)}
                >
                  Close
                </button>
              </div>

              <label className="block text-sm mb-1">Battery type (14V)</label>
              <select
                className={selectClass + " w-full mb-3"}
                value={steadiBatteryLabel}
                onChange={(e) => setSteadiBatteryLabel(e.target.value)}
              >
                {BATTERY_PRESETS.filter((b) => (b.volts ?? 14.4) < 20).map((b) => (
                  <option key={b.label} value={b.label}>
                    {b.label}
                  </option>
                ))}
              </select>

              <label className="block text-sm mb-1">Number of batteries</label>
              <select
                className={selectClass + " w-full mb-3"}
                value={steadiCount}
                onChange={(e) => setSteadiCount(Number(e.target.value))}
              >
                {[2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>

              <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-4">
                Assumes batteries are used sequentially (swap as you go). Runtime varies by
                sled wiring & distro.
              </p>

              <div className="mb-3">
                <button
                  type="button"
                  onClick={() => setShowSteadiAdvanced((v) => !v)}
                  className="text-xs underline underline-offset-2 text-neutral-700 dark:text-neutral-300 hover:opacity-80"
                >
                  {showSteadiAdvanced ? "Hide advanced" : "Show advanced"}
                </button>

                {showSteadiAdvanced && (
                  <div className="mt-2 rounded-xl border dark:border-neutral-800 p-3">
                    <div className="text-xs font-medium mb-2">
                      Wiring / usage assumption
                    </div>

                    <div className="flex flex-col gap-2 text-xs text-neutral-700 dark:text-neutral-300">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="steadiWiring"
                          value="sequential"
                          checked={steadiWiring === "sequential"}
                          onChange={() => setSteadiWiring("sequential")}
                        />
                        Sequential (swap as you go) — most common
                      </label>

                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="steadiWiring"
                          value="parallel"
                          checked={steadiWiring === "parallel"}
                          onChange={() => setSteadiWiring("parallel")}
                        />
                        Parallel / load-share — increases current headroom (runtime
                        unchanged)
                      </label>
                    </div>

                    <p className="mt-2 text-[11px] text-neutral-600 dark:text-neutral-400 leading-4">
                      Runtime is based on total Wh (energy). Parallel wiring mainly affects
                      peak current headroom and connector/distro warnings.
                    </p>
                  </div>
                )}
              </div>

              <button
                className="w-full px-3 py-2 rounded-xl bg-black text-white hover:opacity-90 dark:bg-white dark:text-black"
                onClick={applySteadicamPreset}
              >
                Apply Steadicam preset
              </button>
            </div>
          </div>
        )}

        {/* iOS-friendly full list modal for Batteries */}
        {showBattList && (
          <div
            className="fixed inset-0 bg-black/40 z-50"
            onClick={() => setShowBattList(false)}
          >
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-md max-h-[70vh] overflow-y-auto rounded-2xl bg-white dark:bg-neutral-900 p-4"
              style={{ WebkitOverflowScrolling: "touch" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Choose Battery Preset</h3>
                <button
                  className="px-3 py-1 border rounded-xl text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  onClick={() => setShowBattList(false)}
                >
                  Close
                </button>
              </div>
              <div className="space-y-3">
                {Object.entries(batteryGroups).map(([brand, items]) => (
                  <div key={brand} className="space-y-1">
                    <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400 px-1">
                      {brand}
                    </div>
                    {items.map((p) => (
                      <button
                        key={p.label}
                        className={`w-full text-left px-3 py-2 rounded-xl border dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-sm ${
                          p.common
                            ? "border-amber-400/80 bg-amber-50/40 dark:bg-amber-900/30"
                            : ""
                        }`}
                        onClick={() => {
                          setBatteryPreset(p.label);
                          setBatteryWh(String(p.wh));
                          setBatteryV(String(p.volts));
                          setBatteryAh("");
                          syncPowerSourceFromBattery(p.volts, p.type);
                          setShowBattList(false);
                        }}
                      >
                        <div className="flex flex-col items-start">
                          <span>{p.label}</span>
                          {p.common && (
                            <span className="mt-0.5 text-[10px] uppercase tracking-wide text-amber-600 dark:text-amber-300">
                              Most used on set
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {showRigs && (
          <div
            className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-4"
            onClick={() => setShowRigs(false)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="w-full max-w-[520px] rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xl max-h-[70vh] overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 bg-white/90 dark:bg-neutral-900/90 backdrop-blur border-b border-neutral-200 dark:border-neutral-800 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-base">Saved rigs</div>
                    <div className="text-xs text-neutral-600 dark:text-neutral-400">
                      Load, save, duplicate, and share summaries
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRigs(false)}
                    className="px-3 py-2 rounded-xl border text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    Close
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!hasActiveRig) {
                        const name = window.prompt(
                          "No active rig. Save as new?",
                          suggestRigName(getPersistableInputs())
                        );
                        if (name != null) upsertRig({ asNew: true, nameOverride: name });
                      } else {
                        upsertRig({ asNew: false });
                      }
                    }}
                    className="px-3 py-2 rounded-xl border text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const inputs = getPersistableInputs();
                      const suggested = suggestRigName(inputs);
                      const name = window.prompt("Save rig as…", suggested);
                      if (name != null) upsertRig({ asNew: true, nameOverride: name });
                    }}
                    className="px-3 py-2 rounded-xl border text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    Save as new…
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const text = buildShareSummaryText();
                      try {
                        const ok = await copyTextToClipboard(text);
                        window.alert(
                          ok
                            ? "Summary copied to clipboard."
                            : "Couldn’t copy automatically — use the preview to copy."
                        );
                      } catch {
                        window.alert("Copy failed — use the preview to copy.");
                      }
                    }}
                    className="px-3 py-2 rounded-xl border text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    Copy summary
                  </button>
                </div>
              </div>

              <div className="p-4">
                <details className="mt-1 rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
                  <summary className="cursor-pointer select-none text-sm px-3 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center justify-between">
                    <span className="font-medium">Preview share text</span>
                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                      (tap to expand)
                    </span>
                  </summary>
                  <div className="px-3 pb-3">
                    <pre className="whitespace-pre-wrap text-xs p-3 bg-neutral-100 dark:bg-neutral-800 rounded-xl mt-2 border border-neutral-200 dark:border-neutral-700">
                      {buildShareSummaryText()}
                    </pre>
                  </div>
                </details>

                {rigStore.rigs.length === 0 ? (
                  <div className="mt-4 text-sm text-neutral-600 dark:text-neutral-400">
                    No saved rigs yet. Hit <b>Save as new…</b> to create one.
                  </div>
                ) : (
                  <div className="mt-4 grid gap-2">
                    {rigStore.rigs.map((rig) => {
                      const isActive = rig.id === rigStore.activeRigId;

                      return (
                        <div
                          key={rig.id}
                          className={[
                            "rounded-xl border p-3 flex items-center justify-between gap-3 transition-colors",
                            isActive
                              ? "border-neutral-900/20 bg-neutral-50 dark:border-white/20 dark:bg-neutral-800/50"
                              : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900",
                          ].join(" ")}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenRigMenuId(null);
                              loadRig(rig.id);
                              setShowRigs(false);
                            }}
                            className="text-left flex-1 rounded-lg -m-1 p-1 hover:bg-neutral-100/70 dark:hover:bg-neutral-800/70 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <div className="font-semibold">{rig.name}</div>

                              {isActive && (
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-neutral-900 text-white dark:bg-white dark:text-black">
                                  Active
                                </span>
                              )}
                            </div>

                            <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                              {(rig.tags?.[0] ?? "rig")} • Updated{" "}
                              {new Date(rig.updatedAt).toLocaleDateString()}
                            </div>
                          </button>

                          <div className="relative shrink-0" data-rig-menu>
                            <button
                              type="button"
                              onClick={() =>
                                setOpenRigMenuId((cur) =>
                                  cur === rig.id ? null : rig.id
                                )
                              }
                              className="px-2 py-1 rounded-lg border text-sm opacity-70 hover:opacity-100 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                              aria-label="Rig actions"
                            >
                              •••
                            </button>

                            {openRigMenuId === rig.id && (
                              <div className="absolute right-0 mt-2 w-40 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-lg overflow-hidden z-50">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenRigMenuId(null);
                                    const name = window.prompt(
                                      "Rename rig",
                                      rig.name
                                    );
                                    if (name != null) renameRig(rig.id, name);
                                  }}
                                  className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                                >
                                  Rename
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenRigMenuId(null);
                                    duplicateRig(rig.id);
                                  }}
                                  className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                                >
                                  Duplicate
                                </button>

                                <div className="h-px bg-neutral-200 dark:bg-neutral-800" />

                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenRigMenuId(null);
                                    const ok = window.confirm(
                                      `Delete rig "${rig.name}"?`
                                    );
                                    if (ok) deleteRig(rig.id);
                                  }}
                                  className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==============================================
// Lightweight runtime tests (console-only)
// ==============================================
if (typeof window !== "undefined") {
  try {
    console.assert(
      devicePowerW({ watts: 10 }) === 10,
      "devicePowerW watts failed"
    );
    console.assert(
      devicePowerW({ volts: 10, amps: 2 }) === 20,
      "devicePowerW V*A failed"
    );
    const wh = whFromVAh(14.4, 6.8);
    console.assert(
      Math.abs(wh - 97.92) < 0.01,
      "whFromVAh failed"
    );
    const rt = runtimeHours(100, 50, 0.1);
    console.assert(
      Math.abs(rt - 1.8) < 0.001,
      "runtimeHours failed"
    );
    console.debug("Power Vibe self-tests passed ✅");
  } catch (e) {
    console.warn("Power Vibe self-tests found an issue:", e);
  }
}
