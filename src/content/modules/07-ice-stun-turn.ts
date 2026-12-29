import type { ModuleContent } from "../types";

export const moduleContent: ModuleContent = {
  "id": "07-ice-stun-turn",
  "title": "ICE, STUN and TURN",
  "lede": "Finding a working media path through NATs and firewalls.",
  "diagramSvg": "<svg viewBox=\"0 0 340 180\" role=\"img\" aria-label=\"ICE paths\"><text x=\"170\" y=\"30\" text-anchor=\"middle\" fill=\"currentColor\">Peer A · home NAT</text><text x=\"170\" y=\"80\" text-anchor=\"middle\" fill=\"currentColor\">STUN · direct path · TURN</text><text x=\"170\" y=\"130\" text-anchor=\"middle\" fill=\"currentColor\">Peer B · hospital or corporate firewall</text></svg>",
  "body": [
    "ICE gathers host, server-reflexive, and relayed candidates and tests pairs of them. Host is preferred, then srflx, then relay.",
    "STUN tells a device its public address. TURN forwards media when a direct path fails. Trickle ICE speeds setup; an ICE restart can recover after a network change."
  ],
  "takeaways": [
    "ICE gathers host, server-reflexive and relayed candidates and tests pairs of them.",
    "STUN tells a device its public address; TURN forwards media when a direct path fails.",
    "Host candidates are generally preferred over server-reflexive candidates, and relayed candidates come last.",
    "Symmetric NATs and restrictive firewalls are common reasons a call needs TURN.",
    "Trickle ICE speeds up setup, and an ICE restart can recover after a network change."
  ],
  "quiz": [
    {
      "q": "Which candidate is learned by asking STUN what public address it sees?",
      "choices": [
        "host",
        "srflx",
        "relay"
      ],
      "answer": 1,
      "explain": "A server-reflexive candidate is the public IP address and port observed by the STUN server."
    },
    {
      "q": "A firewall allows only TCP port 443. Which fallback is most likely to connect?",
      "choices": [
        "A direct UDP host path",
        "TURN over TLS on 443",
        "TURN over UDP"
      ],
      "answer": 1,
      "explain": "TURN over TLS on 443 uses the port that restrictive networks commonly allow for HTTPS."
    },
    {
      "q": "Your phone switches from Wi-Fi to cellular during a call. What can ICE do?",
      "choices": [
        "Restart with new credentials and gather new candidates",
        "Only end the call",
        "Convert all media to DNS"
      ],
      "answer": 0,
      "explain": "An ICE restart finds a new path while keeping the existing WebRTC session."
    }
  ],
  "sources": [
    {
      "label": "RFC 8445: Interactive Connectivity Establishment (ICE)",
      "href": "https://www.rfc-editor.org/rfc/rfc8445.html"
    },
    {
      "label": "RFC 8489: Session Traversal Utilities for NAT (STUN)",
      "href": "https://www.rfc-editor.org/rfc/rfc8489.html"
    },
    {
      "label": "RFC 8656: TURN",
      "href": "https://www.rfc-editor.org/rfc/rfc8656.html"
    },
    {
      "label": "RFC 8838: Trickle ICE",
      "href": "https://www.rfc-editor.org/rfc/rfc8838.html"
    },
    {
      "label": "RFC 9429: JSEP",
      "href": "https://www.rfc-editor.org/rfc/rfc9429.html"
    },
    {
      "label": "RFC 8829: Original JSEP (obsoleted by RFC 9429)",
      "href": "https://www.rfc-editor.org/rfc/rfc8829.html"
    },
    {
      "label": "WebRTC for the Curious: Connecting",
      "href": "https://webrtcforthecurious.com/docs/03-connecting/"
    }
  ],
  "videos": [
    {
      "id": "JrxSDIJv5xs",
      "title": "Swatting NATs with TURN and WebRTC",
      "caption": "A conference talk on traversing NATs and using TURN relays. · Kranky Geek · 24:08"
    }
  ],
  "playground": {
    "href": "/play/ice/",
    "label": "Gather live ICE candidates"
  },
  "callout": "Why TURN costs money: a TURN server relays every media byte, so it costs bandwidth and cloud egress plus always-on servers. STUN only sends a tiny request and returns the observed public address. This course's live playgrounds use public STUN only, so they may fail behind symmetric NATs or on locked-down networks."
};
