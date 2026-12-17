"use client";

import { BedDouble, ShieldAlert } from "lucide-react";
import { useTenant } from "@/features/tenants/tenant-context";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export default function AccommodationPage() {
  const { activeTenant, rooms, updateRoomStatus } = useTenant();

  if (!activeTenant.entitlements.modules.accommodation) {
    return (
      <Card className="p-8 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-amber-600" />
        <h2 className="mt-3 font-serif text-xl font-bold text-stone-900">
          Accommodation Module Locked on Current Plan
        </h2>
        <p className="mt-1 text-sm text-stone-600">
          {activeTenant.shortName} is on the{" "}
          <strong className="uppercase">{activeTenant.plan}</strong> plan.
          Upgrade to Devasthanam Plan in Super Admin to unlock Dharamshala &amp;
          Room management.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-950">
            Dharamshala &amp; Room Allocation
          </h2>
          <p className="text-sm text-stone-600">
            Manage guest houses, pilgrim beds, check-ins, and overlap-safe room
            reservations.
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="success">
            Available: {rooms.filter((r) => r.status === "available").length}
          </Badge>
          <Badge variant="saffron">
            Occupied: {rooms.filter((r) => r.status === "occupied").length}
          </Badge>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {rooms.map((room) => (
          <Card key={room.id} className="p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                    <BedDouble className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-stone-900">
                      Room {room.roomNumber}
                    </h3>
                    <p className="text-xs text-stone-500">{room.blockName}</p>
                  </div>
                </div>
                <Badge
                  variant={
                    room.status === "available"
                      ? "success"
                      : room.status === "occupied"
                        ? "saffron"
                        : room.status === "reserved"
                          ? "warning"
                          : "danger"
                  }
                >
                  {room.status}
                </Badge>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-stone-600">
                <span>
                  {room.category} ({room.capacity} beds)
                </span>
                <span className="font-bold text-stone-900">
                  {formatCurrency(room.ratePerNight)} / night
                </span>
              </div>

              {room.currentGuest ? (
                <div className="mt-3 rounded-xl bg-[#fcfaf7] p-3 text-xs border border-[#efe9e0]">
                  <p className="font-semibold text-stone-800">
                    Guest: {room.currentGuest}
                  </p>
                  {room.checkOutDate ? (
                    <p className="text-stone-500">
                      Check-out: {room.checkOutDate}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="mt-5 flex gap-2 border-t border-stone-100 pt-4">
              {room.status === "available" ? (
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() =>
                    updateRoomStatus(room.id, "occupied", "Walk-in Yatri")
                  }
                >
                  Quick Check-In
                </Button>
              ) : room.status === "occupied" || room.status === "reserved" ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => updateRoomStatus(room.id, "available")}
                >
                  Mark Checked Out
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex-1"
                  onClick={() => updateRoomStatus(room.id, "available")}
                >
                  Ready for Stay
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
