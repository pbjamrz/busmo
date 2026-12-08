"use client";

import { useCallback, useEffect, useState } from "react";
import { getBuses, subscribeToBusChanges, type Bus } from "./bus-data";
import { buildRouteStops, getRouteStopLinks, getRoutes, type Route, type RouteStopLink } from "./route-data";
import { getBusStops, type Stop } from "./stop-data";
import { describeError } from "./supabase";

const BUS_POLL_INTERVAL_MS = 5000;

type StaticData = { routes: Route[]; stops: Stop[]; links: RouteStopLink[] };

export { buildRouteStops };

export function useTransitData() {
  const [staticData, setStaticData] = useState<StaticData | null>(null);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busError, setBusError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Routes, stops and route_stop rarely change, so they are loaded once per attempt.
  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const [routes, stops, links] = await Promise.all([
          getRoutes(controller.signal),
          getBusStops(controller.signal),
          getRouteStopLinks(controller.signal),
        ]);
        if (controller.signal.aborted) return;
        setStaticData({ routes, stops, links });
        setError(null);
      } catch (caught) {
        if (!controller.signal.aborted) setError(describeError(caught));
      }
    }

    void load();
    return () => controller.abort();
  }, [attempt]);

  // Buses move, so they are refreshed on a timer and whenever Realtime reports a change.
  useEffect(() => {
    const controller = new AbortController();
    let isFetching = false;

    async function refresh() {
      if (isFetching) return;
      isFetching = true;
      try {
        const next = await getBuses(controller.signal);
        if (controller.signal.aborted) return;
        setBuses(next);
        setBusError(false);
      } catch {
        // Keep showing the last known positions.
        if (!controller.signal.aborted) setBusError(true);
      } finally {
        isFetching = false;
      }
    }

    void refresh();
    const timer = setInterval(() => void refresh(), BUS_POLL_INTERVAL_MS);
    const unsubscribe = subscribeToBusChanges(() => void refresh());

    return () => {
      controller.abort();
      clearInterval(timer);
      unsubscribe();
    };
  }, [attempt]);

  const updateBusStatus = useCallback((plate: string, seatingStatus: string) => {
    setBuses((current) => current.map((bus) => bus.plate === plate ? { ...bus, seatingStatus } : bus));
  }, []);

  const reload = useCallback(() => {
    setError(null);
    setAttempt((current) => current + 1);
  }, []);

  return {
    status: error ? "error" as const : staticData ? "ready" as const : "loading" as const,
    error,
    busError,
    routes: staticData?.routes ?? [],
    stops: staticData?.stops ?? [],
    links: staticData?.links ?? [],
    buses,
    updateBusStatus,
    reload,
  };
}
