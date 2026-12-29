import type { ModuleContent } from "./types";
import { moduleContent as m01 } from "./modules/01-packets-ip";
import { moduleContent as m02 } from "./modules/02-tcp-udp";
import { moduleContent as m03 } from "./modules/03-dns-sockets";
import { moduleContent as m04 } from "./modules/04-nat-firewalls";
import { moduleContent as m05 } from "./modules/05-tls-dtls";
import { moduleContent as m06 } from "./modules/06-http-signaling";
import { moduleContent as m07 } from "./modules/07-ice-stun-turn";
import { moduleContent as m08 } from "./modules/08-rtp-srtp";
import { moduleContent as m09 } from "./modules/09-jitter-congestion";
import { moduleContent as m10 } from "./modules/10-sfu-simulcast";
import { moduleContent as m11 } from "./modules/11-pstn-sip";
import { moduleContent as m12 } from "./modules/12-production";
import { moduleContent as m13 } from "./modules/13-capstone";

export const MODULE_CONTENT: Record<string, ModuleContent> = {
  "01-packets-ip": m01,
  "02-tcp-udp": m02,
  "03-dns-sockets": m03,
  "04-nat-firewalls": m04,
  "05-tls-dtls": m05,
  "06-http-signaling": m06,
  "07-ice-stun-turn": m07,
  "08-rtp-srtp": m08,
  "09-jitter-congestion": m09,
  "10-sfu-simulcast": m10,
  "11-pstn-sip": m11,
  "12-production": m12,
  "13-capstone": m13,
};
