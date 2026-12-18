import { Truck, RotateCcw, ShieldCheck } from 'lucide-react';

import type {Content} from "../../lib/content";
// Display copy does not change store policies.
export default function ServiceHighlights({content}:{content:Content}){
const serviceHighlights = [
  { Icon: Truck, title: content.deliveryTitle, text: content.deliveryText },
  { Icon: RotateCcw, title: content.returnTitle, text: content.returnText },
  { Icon: ShieldCheck, title: content.paymentTitle, text: content.paymentText },
];


  return (
    <section className="services">{serviceHighlights.map(({ Icon, title, text },i) => <div key={i}>
        <Icon strokeWidth={1.4} />
        <strong>{title}</strong>
        <small>{text}</small>
      </div>)}</section>
  );
}
