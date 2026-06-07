import {
  colonyEventSeverities,
  colonyEventTypes,
  type ColonyEventSeverityValue,
  type ColonyEventTypeValue,
} from "./constants";

export type TimelineFilters = {
  type?: ColonyEventTypeValue;
  severity?: ColonyEventSeverityValue;
  colonistId?: string;
};

function getSingleSearchParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export function parseTimelineFilters(searchParams: {
  type?: string | string[];
  severity?: string | string[];
  colonist?: string | string[];
}): TimelineFilters {
  const type = getSingleSearchParam(searchParams.type);
  const severity = getSingleSearchParam(searchParams.severity);
  const colonistId = getSingleSearchParam(searchParams.colonist);

  return {
    type: colonyEventTypes.includes(type as ColonyEventTypeValue)
      ? (type as ColonyEventTypeValue)
      : undefined,
    severity: colonyEventSeverities.includes(
      severity as ColonyEventSeverityValue,
    )
      ? (severity as ColonyEventSeverityValue)
      : undefined,
    colonistId: colonistId || undefined,
  };
}

export function hasActiveTimelineFilters(filters: TimelineFilters) {
  return Boolean(filters.type || filters.severity || filters.colonistId);
}
