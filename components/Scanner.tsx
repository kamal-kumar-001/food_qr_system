"use client";

import { useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";

type ScannerProps = {
  meal: string;
  volunteer: string;
  active: boolean;
  onStatus: (value: string) => void;
};

function formatPreviousScan(value: unknown) {
  if (!value) return "";

  const text = String(value).trim();
  const alreadyFormatted = /^At\s+\d{1,2}\.\d{2}\s*(AM|PM),\s*on\s+\d{1,2}\.\d{1,2}$/i;

  if (alreadyFormatted.test(text)) {
    return text;
  }

  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::\d{2})?/);

  if (!match) {
    return text;
  }

  const day = match[3];
  const month = match[2];
  let hour = Number(match[4]);
  const minute = match[5];
  const period = hour >= 12 ? "PM" : "AM";

  hour = hour % 12 || 12;

  return `At ${hour}.${minute} ${period}, on ${day}/${month}`;
}

export default function Scanner({ meal, volunteer, active, onStatus }: ScannerProps) {
  const mealRef = useRef(meal);
  const volunteerRef = useRef(volunteer);
  const processingRef = useRef(false);

  useEffect(() => {
    mealRef.current = meal;
  }, [meal]);

  useEffect(() => {
    volunteerRef.current = volunteer;
  }, [volunteer]);

  useEffect(() => {
    if (!active) return;

    let cancelled = false;
    let started = false;
    let stopping = false;
    const scanner = new Html5Qrcode("reader", false);

    const stopScanner = async () => {
      if (stopping) return;

      stopping = true;

      try {
        if (started) {
          await scanner.stop();
        }
      } catch {
        // ignore stop errors during fast refresh or permission changes
      }

      try {
        scanner.clear();
      } catch {
        // ignore clear errors during cleanup
      }
    };

    const onScanFailure = () => {
      // ignore scan failures and keep the scanner active
    };

    const onScanSuccess = async (decodedText: string) => {
      if (processingRef.current) return;

      const guestId = decodedText.trim();
      const selectedMeal = mealRef.current;
      const selectedVolunteer = volunteerRef.current.trim();

      if (!guestId) return;

      processingRef.current = true;
      onStatus("Validating...");

      try {
        const response = await fetch("/api/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            guestId,
            meal: selectedMeal,
            volunteer: selectedVolunteer,
          }),
        });

        const data = await response.json();
        const guestName = data.name || data.guestName || guestId;

        if (data.success) {
          onStatus(`Allowed: ${guestName}`);
        } else {
          const previousScan = formatPreviousScan(data.previousScan);
          const when = previousScan ? ` ${previousScan}` : "";
          onStatus(`${data.message || "Not allowed"}: ${guestName}${when}`);
        }
      } catch (error) {
        onStatus("Network error. Try again.");
      }

      setTimeout(() => {
        processingRef.current = false;
      }, 1500);
    };

    const startPromise = scanner
      .start(
        { facingMode: "environment" },
        {
          fps: 8,
          qrbox: { width: 240, height: 240 },
          aspectRatio: 1,
        },
        onScanSuccess,
        onScanFailure
      )
      .then(() => {
        started = true;
        if (cancelled) {
          return stopScanner();
        }
      })
      .catch(() => {
        if (!cancelled) {
          onStatus("Camera permission needed.");
        }
      });

    return () => {
      cancelled = true;
      processingRef.current = false;
      startPromise.finally(stopScanner);
    };
  }, [active, onStatus]);

  return (
    <div
      id="reader"
      style={{
        marginTop: 20,
        width: "100%",
        maxWidth: 360,
        marginInline: "auto",
      }}
    />
  );
}
