import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface FaqItem {
  q: string;
  a: string;
}

export function PricingFaq({ items }: { items: FaqItem[] }) {
  return (
    <Accordion
      defaultValue={["faq-0"]}
      className="rounded-xl border border-border bg-card px-6 shadow-soft"
    >
      {items.map((item, idx) => (
        <AccordionItem key={item.q} value={`faq-${idx}`}>
          <AccordionTrigger className="py-5 text-base">
            {item.q}
          </AccordionTrigger>
          <AccordionContent className="pb-5 text-sm leading-relaxed">
            {item.a}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
