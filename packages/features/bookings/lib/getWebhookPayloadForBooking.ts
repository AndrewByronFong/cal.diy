import type { EventPayloadType, EventTypeInfo, SeatHoldStatus } from "@calcom/features/webhooks/lib/sendPayload";
import type { CalendarEvent } from "@calcom/types/Calendar";

function deriveSeatHoldStatus(
  payments: { paymentOption?: string | null; success?: boolean | null }[] = []
): SeatHoldStatus {
  const holdPayments = payments.filter((payment) => payment.paymentOption === "HOLD");
  if (!holdPayments.length) return "not_required";
  if (holdPayments.some((payment) => payment.success === true)) return "authorized";
  if (holdPayments.some((payment) => payment.success === false)) return "pending";
  return "failed";
}

export const getWebhookPayloadForBooking = ({
  booking,
  evt,
}: {
  booking: {
    eventType: {
      title: string;
      description: string | null;
      requiresConfirmation: boolean;
      price: number;
      currency: string;
      length: number;
      id: number;
    } | null;
    id: number;
    eventTypeId: number | null;
    userId: number | null;
    payment?: { paymentOption?: string | null; success?: boolean | null }[];
  };
  evt: CalendarEvent;
}) => {
  const eventTypeInfo: EventTypeInfo = {
    eventTitle: booking.eventType?.title,
    eventDescription: booking.eventType?.description,
    requiresConfirmation: booking.eventType?.requiresConfirmation || null,
    price: booking.eventType?.price,
    currency: booking.eventType?.currency,
    length: booking.eventType?.length,
  };

  const payload: EventPayloadType = {
    ...evt,
    ...eventTypeInfo,
    bookingId: booking.id,
    seatHoldStatus: deriveSeatHoldStatus(booking.payment),
  };

  return payload;
};
