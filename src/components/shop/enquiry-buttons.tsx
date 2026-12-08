"use client";

import { MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { whatsappLink, telLink } from "@/lib/utils/whatsapp";
import { recordEnquiry } from "@/features/analytics/actions";

export function EnquiryButtons({
  shopId,
  shopName,
  phone,
  productName,
  productId,
}: {
  shopId: string;
  shopName: string;
  phone: string | null;
  productName?: string;
  productId?: string;
}) {
  if (!phone) return null;

  const message = productName
    ? `Hi ${shopName}, I'm interested in "${productName}".`
    : `Hi ${shopName}, I'd like to know more about your shop.`;

  return (
    <div className="flex gap-2">
      <Button
        variant="gradient"
        className="flex-1"
        asChild
        onClick={() => recordEnquiry(shopId, "whatsapp", productId)}
      >
        <a href={whatsappLink(phone, message)} target="_blank" rel="noopener noreferrer">
          <MessageCircle className="h-4 w-4" /> WhatsApp
        </a>
      </Button>
      <Button
        variant="outline"
        className="flex-1"
        asChild
        onClick={() => recordEnquiry(shopId, "call", productId)}
      >
        <a href={telLink(phone)}>
          <Phone className="h-4 w-4" /> Call
        </a>
      </Button>
    </div>
  );
}
