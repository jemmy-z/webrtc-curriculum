# WebRTC curriculum export

This folder contains the source of all 14 Canvas pages for porting to the public static site at webrtc.jemmy.info. Each `.canvas.tsx` file is a self-contained React/TSX module. The copies are unchanged except for the public-site edits listed below. The original Canvas pages were not modified.

`videos.json` maps each module number to its verified videos: `{module, id, title, channel, length, why}`. `why` is the one-line caption.

## Changes for the public site

- Module 13 was retitled from "Owning WebRTC at Epic-scale: build vs buy" to "Owning WebRTC at scale: build vs buy". This removes the only named reference to the organization. The shared `COURSE` navigation data in all 14 files was updated, as was the module 13 page title.
- Module 13: Generalized the page summary, which addressed the team running HTTPS traffic today.
- Module 13: Changed the section heading "HTTPS today" to "HTTPS requests".
- Module 13: Relabeled the vendor table column "Today" as "Managed vendors (example)", so the table no longer describes a particular team's current vendor setup. Public vendor names remain as generic examples.
- Module 13: Changed the observability diagram label "Today: HTTPS request logs" to "HTTPS: request logs".
- Module 13: Removed "today" from the media-quality diagram's accessible description.
- Module 13: Changed the media-quality diagram label "Handled by the vendor today" to "Handled by a managed vendor".
- Module 13: Changed a challenge description that referred to quirks vendors absorb "today".
- Kept generic public teaching content: Daily, Twilio, and Vonage as vendor examples, Azure Web PubSub as a general chat example, and hospital, patient, and HIPAA scenarios. The public site address webrtc.jemmy.info is also unchanged.

## Canvas-specific parts to replace

| Canvas kit item | Plain HTML/CSS/JS replacement |
| --- | --- |
| `import ... from "grok/canvas"` and TSX | Remove the imports and JSX; build markup with HTML and update it with DOM APIs. |
| `Page` | `<main>` with an `<h1>` and summary. `width="column"` is a reading column; `width="wide"` is a wider layout. |
| `Section` | `<section>` with a heading and `id`. Collapsible sections can use `<details>`/`<summary>`, honoring `defaultOpen`. |
| `Text`, `BulletList`, `Callout` | Paragraphs or spans, `<ul>`, and an `<aside>` with a bold lead. |
| `Grid` | CSS Grid that collapses to one column on narrow screens. |
| `Table` | `<table>` built from `columns` and `rows`. |
| `LinkCards` | A list of `<a>` elements. |
| `TableOfContents` | A `<nav>` of links to section IDs. |
| `Image` with `asset:video-...` | These canvas assets are not included. Use `https://i.ytimg.com/vi/<ID>/hqdefault.jpg` or a downloaded copy. |
| `useGrokTheme()` | CSS custom properties with light and dark themes, for example via `prefers-color-scheme`. |
| `useState`, `useEffect`, `useRef`, `Fragment`, TypeScript types | Plain state objects, event listeners, and cleanup for timers. |

Other porting details:

- **Links:** `COURSE_HOME` and every `COURSE[].href` point to Canvas pages. Replace them with relative links between the static pages. Course links currently open in a new tab. Each module has home, previous, and next navigation at the top and bottom.
- **Videos:** Canvas could not use iframes, so it shows thumbnail cards. On the static site, use `<iframe src="https://www.youtube.com/embed/<ID>" loading="lazy" allowfullscreen title="...">` in a responsive 16:9 container, without autoplay. Keep the caption (why, channel, length) and the "Open in YouTube" link to `https://youtu.be/<ID>`.
- **Custom helpers:** Each file defines its own helpers: `Root`, `Btn`, `Controls`, `Choice`, `Slider`, `Note`, `MiniTable`, `Diagram`, `StepNav`, `Videos`, `Quiz`, `CourseLink`, and `CourseNav`. Modules 8 and 13 also define SVG helpers `Svg`, `Box`, `Arrow`, `Lbl`, `Line`, and `Frame`. These are already mostly plain elements. Convert React SVG attributes such as `textAnchor`, `strokeWidth`, and `strokeDasharray` to their SVG names.
- **Diagrams:** `Diagram` renders an SVG with a width of 340, using `nodes`, `edges`, optional `zones`, and highlighted `active` nodes and `edgesOn` edge indexes. Other diagrams are inline SVGs.
- **Steppers:** `StepNav` has Previous and Next buttons and numbered step buttons. With `auto`, it advances every 4.5 seconds, starting only when the reader presses Auto-play. Manual navigation stops auto-play. Disable auto-play when `prefers-reduced-motion: reduce` matches.
- **Progress:** Store JSON in localStorage under `webrtc-course-progress-v1`: `{last: number, modules: {"1": {status: "progress" | "done", score?: number, total?: number}}}`. A missing entry means not started. Interacting with a module or following a link to it marks it in progress without undoing completion. Use an in-memory fallback if storage fails, and update other views on `storage`, focus, and the custom `webrtc-course-progress` event.
- **Quizzes:** `Quiz` stores an array of answers, initially null. The first choice for a question locks it and immediately shows correct/incorrect feedback and an explanation. When all questions are answered, mark the module done and save the score. "Try again" clears the current answers.
- **Layout:** Design for narrow phones (check at 466px, including a right-side safe area), 626px, and desktop. Avoid horizontal page scrolling, keep controls at least 44px, support light and dark mode, and respect reduced motion.
- **Live playgrounds:** Modules 6, 7, 8, 9, and 10 contain placeholder slots only. The site is free tier and uses public STUN only, with no TURN relay.

## Home

Source: `home.canvas.tsx`

- `HomeProgress` shows a progress bar and the number of completed modules, a start/continue link, 13 cards with each module's status and quiz score, and a two-step reset button.
- Continue returns to the last visited module if it is unfinished; otherwise it chooses the next unfinished module after it, then wraps to the first unfinished one. When all are done, it links back to the capstone.
- Local component state: `storageOk` and `confirmReset`.
- `HomeMap` is a vertical learning path: 1–5 Networking foundations → 6–9 Connecting and sending media → 10–12 Building a communication service → 13 Capstone.

## 1. Packets and the IP layer

Source: `m01-packets-and-the-ip-layer.canvas.tsx`

### Key diagram

`M1Diagram`: vertical flow Application (audio, video, or a web request) → Transport (TCP or UDP, ports) → Internet (IP source and destination addresses) → Link (Wi-Fi or Ethernet, one hop).

### Simulation and state

`M1Sim`: state `step` starts at 0 and indexes the seven entries in `M1_STEPS`. Steps: application creates audio; add UDP header; add IP and link headers; home router; ISP router; data center router; server unwraps the packet. A zigzag diagram shows Phone → Home router → ISP router → Data center router → Server and highlights the current node and incoming edge. Below it, show the caption, current packet layers, and TTL. TTL starts at 64 when the packet is built and decreases by one at each router.

### Takeaways

- Networks split data into packets, each carrying headers that tell devices where it should go.
- IP addresses identify the source and destination; routers forward each packet toward its destination.
- Encapsulation adds headers at the sender, and the receiver removes them in reverse order.
- IP is best effort: a packet can be lost, delayed, duplicated, or arrive out of order.
- TTL prevents packets from looping forever; IPv6 calls the same field a hop limit.

### Quiz

1. **Which header normally changes on every hop?**
   - A. The link-layer frame header **(correct)**
   - B. The final destination IP address
   - C. The audio data
   - Explanation: Each link has its own frame. IP addresses identify the endpoints, unless something like NAT translates them.
2. **What does IP guarantee about delivery?**
   - A. Every packet arrives in order
   - B. Lost packets are always resent
   - C. Nothing: it makes a best effort **(correct)**
   - Explanation: IP forwards packets when it can. Higher layers, such as TCP, add reliability.
3. **Why does a router decrease the TTL?**
   - A. To encrypt the packet
   - B. To stop packets circling forever **(correct)**
   - C. To choose a transport port
   - Explanation: When the TTL reaches zero, the packet is discarded, so a routing loop cannot keep it alive forever.

### Sources

- [RFC 791: Internet Protocol](https://www.rfc-editor.org/rfc/rfc791.html)
- [RFC 8200: Internet Protocol, Version 6](https://www.rfc-editor.org/rfc/rfc8200.html)

## 2. TCP vs UDP

Source: `m02-tcp-vs-udp.canvas.tsx`

### Key diagram

`M2Handshake`: sequence diagram between Client and Server: SYN →, ← SYN-ACK, ACK →, Data →, ← ACK. A note contrasts this with UDP, which sends independent datagrams without a handshake.

### Simulation and state

`M2Sim`: state `proto` ("TCP" default, or "UDP"), `loss` (0–60%, step 5, default 20), and `tick` (default 0). Changing protocol or loss resets `tick`. Six packets are processed into precomputed frames. Packet index `i` is lost when `((i * 37 + 23) % 100) < loss`, giving a repeatable pattern. TCP delivers only consecutive packets and holds later ones in a receive buffer; after the first pass it retransmits lost packets and releases the buffered ones. UDP delivers arriving packets immediately and leaves a gap for lost ones. Display per-packet link status, delivered packets, the TCP receive buffer, and a caption. Previous, Next, and Reset controls navigate the frames.

### Takeaways

- TCP opens a connection with a three-way handshake and delivers an ordered, reliable byte stream.
- TCP acknowledges data and retransmits missing data; later bytes wait until earlier missing bytes arrive.
- UDP sends independent datagrams without connection setup, ordering, or automatic retransmission.
- Files and chat messages need every byte. Live audio and video usually prefer timely delivery, so WebRTC media normally uses UDP.

### Quiz

1. **Packet 2 is lost and packet 3 arrives over TCP. When does the application get packet 3?**
   - A. Immediately
   - B. After packet 2 is recovered **(correct)**
   - C. Never
   - Explanation: TCP delivers an ordered stream, so packet 3 waits for packet 2. This is head-of-line blocking.
2. **Which statement describes UDP?**
   - A. It always retransmits lost packets
   - B. It performs a three-way handshake
   - C. It sends datagrams without guaranteeing delivery **(correct)**
   - Explanation: UDP is a minimal transport. Applications can add their own feedback or recovery on top.
3. **Why does live audio usually use UDP?**
   - A. A late retransmitted sound may no longer be useful **(correct)**
   - B. UDP encrypts every packet
   - C. UDP never loses packets
   - Explanation: Real-time media has playback deadlines. Skipping missing audio is often better than pausing everything to recover it.

### Sources

- [RFC 9293: Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293.html)
- [RFC 768: User Datagram Protocol](https://www.rfc-editor.org/rfc/rfc768.html)
- [RFC 5681: TCP Congestion Control](https://www.rfc-editor.org/rfc/rfc5681.html)

## 3. DNS, ports and sockets

Source: `m03-dns-ports-and-sockets.canvas.tsx`

### Key diagram

`M3Diagram`: incoming packets arriving at one server IP branch by destination port to DNS (53), HTTPS (443), and media (UDP port).

### Simulation and state

`M3Sim`: independent state `step` (default 0) and `tab` (connection count, default 2, range 1–4). The six DNS steps in `M3_STEPS` are: check local cache, ask recursive resolver, ask root server, ask .com server, ask authoritative server, return and cache. The diagram highlights the active servers for a lookup of chat.example.com. A separate socket table uses TCP connections from 192.0.2.10 with local ports 51000–51003 to the same server, 198.51.100.20:443. Buttons open or close one connection.

### Takeaways

- DNS translates names such as chat.example.com into IP addresses.
- A recursive resolver can answer from its cache or follow referrals from root to top-level domain to authoritative servers.
- A port identifies a program or service on a device. TCP and UDP have separate port spaces.
- A network flow is commonly identified by protocol, source IP, source port, destination IP, and destination port.

### Quiz

1. **Which DNS server holds the final answer for example.com?**
   - A. The root server
   - B. The authoritative server for example.com **(correct)**
   - C. The home router
   - Explanation: The authoritative server is responsible for the domain's records. Other servers can refer queries or cache answers.
2. **Two browser tabs connect to the same HTTPS server. What usually distinguishes those connections?**
   - A. Different local ports **(correct)**
   - B. Different server domain protocols
   - C. Different DNS root servers
   - Explanation: The client typically assigns a different local port to each connection to the same server.
3. **How long can a DNS answer normally be reused from a cache?**
   - A. Forever
   - B. Until its TTL expires **(correct)**
   - C. Only until the next packet
   - Explanation: The TTL limits how long a cached DNS record may be reused before a fresh lookup.

### Sources

- [RFC 1034: Domain names: concepts and facilities](https://www.rfc-editor.org/rfc/rfc1034.html)
- [RFC 1035: Domain names: implementation](https://www.rfc-editor.org/rfc/rfc1035.html)
- [MDN: What is a domain name?](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_domain_name)

## 4. NAT and firewalls

Source: `m04-nat-and-firewalls.canvas.tsx`

### Key diagram

`M4Diagram`: a phone and laptop with private IPs inside a home network both connect to one NAT + firewall with a shared public IP.

### Simulation and state

`M4Sim`: state `mode` ("cone" default, or "symmetric"), `rows` (mapping table: inside, outside, destination), `message`, and `active` highlighted diagram nodes. Device A is 192.168.1.10:5000 and device C is 192.168.1.20:5000; the public IP is 203.0.113.5, with ports starting at 40000. Buttons send A → STUN, A → Peer B, and C → STUN. Full-cone creates one mapping per internal endpoint and reuses it; symmetric creates a separate mapping per internal endpoint and destination. Two inbound buttons test packets from STUN or Peer B against the address STUN reported for A. Full-cone delivers either; symmetric delivers only the STUN reply and blocks Peer B. Without a prior mapping learned through STUN, inbound packets are blocked. Changing the NAT type or clicking Clear mappings clears the table. The simulation diagram shows the two private devices, the NAT, STUN server, and Peer B.

### Takeaways

- NAT lets several devices with private addresses share one public IP address, using different public ports.
- The NAT stores a mapping table and translates returning packets back to the original device.
- A stateful firewall tracks outgoing traffic and can block unsolicited incoming traffic.
- Symmetric NATs use different mappings for different destinations, which makes direct peer-to-peer connections harder.

### Quiz

1. **Two laptops at home open connections to the same server. How does the home NAT send replies to the correct laptop?**
   - A. It uses its translation table **(correct)**
   - B. It sends every reply to both
   - C. It changes the server's DNS name
   - Explanation: The NAT records each mapping and reverses the translation for returning packets.
2. **With a symmetric NAT, what happens when the same local socket contacts two different destinations?**
   - A. Both always use the same public port
   - B. Each destination can get a different public mapping **(correct)**
   - C. No mapping is created
   - Explanation: Symmetric NAT mappings depend on the destination, so an address learned from STUN may not work for another peer.
3. **What is the difference between NAT and a firewall?**
   - A. They are exactly the same
   - B. NAT translates addresses; a firewall decides which traffic is allowed **(correct)**
   - C. Only NAT encrypts traffic
   - Explanation: One device often performs both jobs, but translating addresses and filtering traffic are separate functions.

### Sources

- [RFC 1918: Address allocation for private internets](https://www.rfc-editor.org/rfc/rfc1918.html)
- [RFC 4787: NAT behavioral requirements for UDP](https://www.rfc-editor.org/rfc/rfc4787.html)
- [RFC 3489: Classic STUN definition of NAT types](https://www.rfc-editor.org/rfc/rfc3489.html)

## 5. TLS and DTLS

Source: `m05-tls-and-dtls.canvas.tsx`

### Key diagram

`M5Diagram`: two protocol stacks. Left: HTTP / WebSocket → TLS → TCP → IP. Right: SRTP media / SCTP → DTLS → UDP → IP. The encryption layer is highlighted.

### Simulation and state

`M5Sim`: state `mode` ("TLS" default, or "DTLS"), `step` (default 0), and `tamper` (default false). Switching protocol resets the step; a toggle simulates an invalid identity. Five steps: Hello; Certificate and key share; Verify identity; Derive keys; Protected data. TLS uses TCP and verifies a certificate chain through a trusted CA. DTLS uses UDP, retransmits lost handshake messages itself, and verifies the certificate against the SDP fingerprint before deriving SRTP keys. If the identity is invalid, step 3 and later show that the handshake failed and no protected data is sent. The diagram connects Client and Server, labels the underlying transport, and shows the trust source.

### Takeaways

- A handshake authenticates the other side and establishes shared keys for encryption.
- HTTPS relies on certificates signed through a trusted certificate authority.
- WebRTC compares the DTLS certificate with a fingerprint previously received in SDP.
- DTLS adapts TLS to datagrams; WebRTC uses DTLS-SRTP to derive keys for SRTP media.
- Encryption provides confidentiality and detects tampering, but it does not hide IP addresses or ports.

### Quiz

1. **How does a browser know a WebRTC peer's DTLS certificate is the expected one?**
   - A. It compares the certificate with the fingerprint in SDP **(correct)**
   - B. UDP carries a trusted port number
   - C. Every packet contains the private key
   - Explanation: The SDP fingerprint ties the media connection to the identity received through signaling.
2. **What should happen if identity verification fails?**
   - A. Switch to unencrypted data
   - B. Continue and show only a warning
   - C. Stop the handshake **(correct)**
   - Explanation: Continuing would allow an impostor to read or alter the communication.
3. **After the handshake, what protects the ongoing data?**
   - A. Symmetric session keys **(correct)**
   - B. A new DNS lookup per packet
   - C. The TCP port number
   - Explanation: Both endpoints derive symmetric session keys, which efficiently protect the following data.

### Sources

- [RFC 8446: TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446.html)
- [RFC 9147: DTLS 1.3](https://www.rfc-editor.org/rfc/rfc9147.html)
- [RFC 5764: DTLS extension to establish keys for SRTP](https://www.rfc-editor.org/rfc/rfc5764.html)

## 6. HTTP, WebSocket and signaling

Source: `m06-http-websocket-and-signaling.canvas.tsx`

### Key diagram

`PubSubFlow`: Client A sends HTTPS to an app server for a token and client URL, then connects over WSS to an Azure Web PubSub hub/group, which fans messages out to Clients B, C, and D. A second part shows WebRTC clients exchanging SDP and ICE via Web PubSub while media travels over UDP with DTLS-SRTP, peer-to-peer or through an SFU. Its `step` state (0–3) selects Negotiate over HTTPS, Open a WebSocket, Join a group, or Fan out a message. Additional diagram `M6Stack`: signaling is HTTPS / WebSocket → TLS → TCP → IP; media is SRTP / RTP → DTLS key exchange → UDP → IP.

### Simulation and state

**Chat vs media (`PubSubCompare`)**: state `severity` (integer 0–4, default 0) and `round` (default 0). The single slider controls loss [0, 5, 10, 20, 30]%, base latency [30, 60, 100, 180, 300] ms, and jitter [0, 10, 20, 40, 70] ms. Six items are generated: item `i` is lost if `((i*29 + 17 + round*13) % 100) < loss`; its delay is latency + jitter for odd `i`, plus another jitter amount for `i === 3`. Chat adds a retransmission delay of `latency*2 + 40` to lost messages and delivers in order: each completion time is the maximum of its own available time and the previous completion time. All chat messages arrive, and the diagram fans them out from Web PubSub to Clients B and C. Media passes through an SFU; a packet plays only if it is not lost and its delay is at most latency + 50 ms, otherwise it is shown as lost or late and dropped. "New traffic sample" increments `round`. The panels sit side by side when there is room and stack on narrow screens. Keep the note that all values are illustrative, including about 50 audio packets/s with 20 ms per packet. Azure Web PubSub is a general public example only.

**Call connection (`M6Call`)**: state `step` (default 0) indexes `M6_STEPS`: Signaling; Find a path with ICE; DTLS handshake; Media and feedback; Data channels; Connecting through an SFU. A persistent 3×3 grid of protocol layers highlights those active in the current step. The stepper offers auto-play. Signaling exchanges SDP offers and answers containing codecs, ICE credentials, and DTLS fingerprints; ICE gathers and trickles candidates and selects a pair; DTLS verifies fingerprints and derives keys; SRTP carries media with RTCP feedback; SCTP over DTLS carries data channels.

**SDP reader (`M6Sdp`)**: state `pick` (default 0). Five buttons show illustrative SDP lines (media, rtpmap, ICE username fragment, DTLS fingerprint, candidate); selecting one displays its meaning. A small diagram compares HTTP request/response with bidirectional WebSocket messages.

### Live playground: WebSocket chat and signaling

Get a token, open a WebSocket, and join a group in a hub, as in the Azure Web PubSub example. The group fans out chat messages and can also carry WebRTC offers, answers and ICE candidates. Currently a placeholder linking to https://webrtc.jemmy.info.

### Takeaways

- HTTP sends requests and responses; WebSocket keeps a connection open so either side can send messages at any time.
- In the Azure Web PubSub chat example, the client gets a connection URL from an app server, connects to a hub, and joins a group where messages fan out.
- WebRTC signaling exchanges SDP and ICE candidates. WebRTC does not define which signaling service carries them.
- Once connected, WebRTC media travels separately, usually over UDP protected by DTLS-SRTP.
- Chat favors reliable, ordered delivery. Live media favors low delay and can skip packets that arrive too late.

### Quiz

1. **How does a browser client get permission to connect to Azure Web PubSub?**
   - A. It asks the app server to negotiate and receives a client URL and access token **(correct)**
   - B. It connects directly to the TURN server
   - C. It uses the DTLS fingerprint as a password
   - Explanation: The app server authenticates the user and returns a client access URL containing a signed token.
2. **An app sends SDP and ICE candidates through Web PubSub. Where does the call's audio go?**
   - A. Through Web PubSub as chat messages
   - B. Over UDP with DTLS-SRTP, peer-to-peer or through an SFU **(correct)**
   - C. Only through the app server's HTTPS endpoint
   - Explanation: Signaling only negotiates the call. Media uses its own transport path.
3. **What does an SDP fingerprint help verify?**
   - A. The chat group's name
   - B. The DNS cache lifetime
   - C. The certificate presented in the DTLS handshake **(correct)**
   - Explanation: Each peer checks that the certificate used in DTLS matches the fingerprint received through signaling.

### Sources

- [Microsoft Learn: Azure Web PubSub hubs, groups and connections](https://learn.microsoft.com/en-us/azure/azure-web-pubsub/key-concepts)
- [Microsoft Learn: Azure Web PubSub client protocols and negotiation](https://learn.microsoft.com/en-us/azure/azure-web-pubsub/concept-client-protocols)
- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [RFC 6455: The WebSocket Protocol](https://www.rfc-editor.org/rfc/rfc6455.html)
- [RFC 9429: JSEP](https://www.rfc-editor.org/rfc/rfc9429.html)
- [RFC 8866: Session Description Protocol](https://www.rfc-editor.org/rfc/rfc8866.html)
- [RFC 8831: WebRTC data channels](https://www.rfc-editor.org/rfc/rfc8831.html)

## 7. ICE, STUN and TURN

Source: `m07-ice-stun-and-turn.canvas.tsx`

### Key diagram

`M7Topology`: Peer A behind a home NAT at the top; the Internet in the middle containing STUN, a direct path, and TURN; Peer B behind a hospital or corporate firewall at the bottom. Its `mode` prop highlights no path, a host or server-reflexive direct path, or the TURN relay. Use distinct colors for host, srflx, and relay candidates.

### Simulation and state

`M7Sim`: state `a` and `b`, both default "restricted"; `lan` (default false); `checked` (default true). Each peer can be public/full-cone, restricted home NAT, symmetric NAT, firewall blocking UDP, or only TCP 443 allowed. A 3×3 table crosses local and remote candidates host, srflx, and relay. In this simplified model, two host candidates succeed only when `lan` is true; a host paired with srflx also succeeds only on the same LAN; srflx-to-srflx succeeds unless either peer blocks UDP or one peer is symmetric and the other is not public/full-cone; any pair containing a relay succeeds unless the other candidate is host. The selected pair is the first successful one ordered by the worse endpoint type, then by the sum of priorities, preferring host > srflx > relay. The controlling agent nominates that pair. Relay transport is TURN/TLS on 443 if either peer allows only TCP 443, otherwise TURN/TCP if either blocks UDP, otherwise TURN/UDP. Buttons toggle the same-local-network option and show or run the connectivity checks.

Additional sections: `M7Gather` has its own `step` through six stages: collect host candidates, ask STUN, request TURN allocation, exchange candidates, check direct pairs, fall back to relay. `M7Fallback` explains symmetric NATs and restrictive firewalls and shows TURN/UDP → TURN/TCP → TURN/TLS on 443. Keep the "Why TURN costs money" callout: TURN relays every media byte, costing bandwidth/egress and always-on servers, while STUN is a tiny request and response. The site's live playgrounds use public STUN only and may fail behind symmetric NATs or locked-down networks. Also retain the notes on trickle ICE and ICE restart.

### Live playground: ICE candidate gathering

Gather ICE candidates using the public STUN server stun:stun.l.google.com:19302 and see your real host and server-reflexive candidates. Currently a placeholder linking to https://webrtc.jemmy.info.

### Takeaways

- ICE gathers host, server-reflexive and relayed candidates and tests pairs of them.
- STUN tells a device its public address; TURN forwards media when a direct path fails.
- Host candidates are generally preferred over server-reflexive candidates, and relayed candidates come last.
- Symmetric NATs and restrictive firewalls are common reasons a call needs TURN.
- Trickle ICE speeds up setup, and an ICE restart can recover after a network change.

### Quiz

1. **Which candidate is learned by asking STUN what public address it sees?**
   - A. host
   - B. srflx **(correct)**
   - C. relay
   - Explanation: A server-reflexive candidate is the public IP address and port observed by the STUN server.
2. **A firewall allows only TCP port 443. Which fallback is most likely to connect?**
   - A. A direct UDP host path
   - B. TURN over TLS on 443 **(correct)**
   - C. TURN over UDP
   - Explanation: TURN over TLS on 443 uses the port that restrictive networks commonly allow for HTTPS.
3. **Your phone switches from Wi-Fi to cellular during a call. What can ICE do?**
   - A. Restart with new credentials and gather new candidates **(correct)**
   - B. Only end the call
   - C. Convert all media to DNS
   - Explanation: An ICE restart finds a new path while keeping the existing WebRTC session.

### Sources

- [RFC 8445: Interactive Connectivity Establishment (ICE)](https://www.rfc-editor.org/rfc/rfc8445.html)
- [RFC 8489: Session Traversal Utilities for NAT (STUN)](https://www.rfc-editor.org/rfc/rfc8489.html)
- [RFC 8656: TURN](https://www.rfc-editor.org/rfc/rfc8656.html)
- [RFC 8838: Trickle ICE](https://www.rfc-editor.org/rfc/rfc8838.html)
- [RFC 9429: JSEP](https://www.rfc-editor.org/rfc/rfc9429.html)
- [RFC 8829: Original JSEP (obsoleted by RFC 9429)](https://www.rfc-editor.org/rfc/rfc8829.html)
- [WebRTC for the Curious: Connecting](https://webrtcforthecurious.com/docs/03-connecting/)

## 8. RTP, RTCP, SRTP and codecs

Source: `m08-rtp-rtcp-srtp-and-codecs.canvas.tsx`

### Key diagram

`LayerStacks`: aligned protocol stacks. HTTPS: IP, TCP, TLS, HTTP. WebRTC: IP, UDP (with ICE, STUN, and TURN), DTLS for key exchange, and SRTP/RTP for media; data channels use SCTP over DTLS. UDP and SRTP are different layers, not alternatives. `PacketAnatomy`: IP header; UDP header (8 bytes); RTP header (12 bytes, readable but authenticated); encrypted and authenticated payload; SRTP authentication tag (10 bytes typical with HMAC-SHA1-80). `LayerRoles` describes what each layer handles.

### Simulation and state

`M8Sim`: state `tamper` ("none" default, "header", "payload", or "replay") and `codec` ("Opus" default). The diagram shows Received packet → Verify tag → either Decrypt + decode or Discard packet. An unchanged packet is accepted after checking its authentication tag and replay status. Altering the RTP header or the payload invalidates the authentication tag; replaying a packet is rejected because the receiver remembers recent packet numbers. The codec selector independently displays a description of Opus, G.711, VP8, H.264, VP9, or AV1 and notes that the RTP payload type identifies the negotiated codec.

### Live playground: WebRTC loopback

Connect two RTCPeerConnections on the same page and watch live getStats graphs for bitrate, packet loss and jitter. Currently a placeholder linking to https://webrtc.jemmy.info.

### Takeaways

- A codec compresses audio or video; RTP packages the compressed data with sequence numbers, timestamps and a stream identifier.
- SRTP encrypts the RTP payload and protects the header and payload against tampering and replay.
- RTCP carries feedback about reception, loss and bandwidth.
- Both ends must agree on a codec during SDP negotiation.

### Quiz

1. **Which part of a typical SRTP packet is encrypted?**
   - A. The RTP header and the payload
   - B. The media payload **(correct)**
   - C. The UDP header
   - Explanation: The RTP header normally remains readable so receivers and forwarders can process the stream, while the payload is encrypted.
2. **What does the RTP SSRC identify?**
   - A. A media stream source **(correct)**
   - B. The user's DNS server
   - C. The video codec family
   - Explanation: The synchronization source identifier distinguishes one RTP stream from others.
3. **A receiver sees that an RTP packet was altered. How does it detect this?**
   - A. By checking the IP address length
   - B. By asking DNS
   - C. By verifying the SRTP authentication tag **(correct)**
   - Explanation: The authentication tag covers the RTP header and the encrypted payload.

### Sources

- [RFC 768: User Datagram Protocol](https://www.rfc-editor.org/rfc/rfc768.html)
- [RFC 3550: RTP and RTCP](https://www.rfc-editor.org/rfc/rfc3550.html)
- [RFC 3711: Secure Real-time Transport Protocol](https://www.rfc-editor.org/rfc/rfc3711.html)
- [RFC 5764: DTLS-SRTP](https://www.rfc-editor.org/rfc/rfc5764.html)
- [RFC 6716: Opus audio codec](https://www.rfc-editor.org/rfc/rfc6716.html)

## 9. Jitter, loss and congestion control

Source: `m09-jitter-loss-and-congestion-control.canvas.tsx`

### Key diagram

`M9Control`: feedback loop Sender (sets bitrate) → Receiver (jitter buffer) → Bandwidth estimator (uses RTCP feedback) → Sender. Its own `step` state moves through four conditions: clear network, queue builds, congested, recovering.

### Simulation and state

`M9Sim`: state `buffer` (0–200 ms, step 20, default 40) and `recovery` ("none" default, "fec", or "nack"). Eight packets are sent every 20 ms: `sent = i*20`. Extra delays are [0, 15, 55, 5, 90, 20, 100, 10] ms; arrival is `sent + 30 + extra`. Packet index 2 is lost: with no recovery it stays lost, FEC recovers it at `sent + 30 + 100`, and NACK at `sent + 30 + 140`. Deadline is `sent + 30 + buffer`; a packet plays if available by its deadline. A timeline SVG shows arrivals and deadlines, with filled dots for on-time packets and hollow dots for late ones. A table shows played count, dropped count, and buffer delay. Values are illustrative.

### Live playground: WebRTC loopback and live stats

Connect two RTCPeerConnections on the same page and watch live getStats graphs for bitrate, packet loss and jitter. Currently a placeholder linking to https://webrtc.jemmy.info.

### Takeaways

- Jitter is variation in packet arrival time. A jitter buffer waits briefly to reorder packets and play them smoothly.
- A larger jitter buffer saves more late packets but adds delay to the conversation.
- FEC adds redundant data ahead of time; NACK asks for retransmission after a loss is detected.
- Bandwidth estimation uses feedback about delay and loss to adjust how much data the sender transmits.

### Quiz

1. **What is the trade-off of increasing the jitter buffer?**
   - A. Fewer late packets, but more delay **(correct)**
   - B. More late packets and less delay
   - C. No effect on audio
   - Explanation: Waiting longer lets more delayed packets arrive in time, but everything is played later.
2. **How does FEC recover lost data?**
   - A. It asks the sender to resend every packet
   - B. It reconstructs data from redundant information sent beforehand **(correct)**
   - C. It switches the whole call to TCP
   - Explanation: Forward error correction adds redundancy, using some extra bandwidth to avoid waiting for retransmission.
3. **Packet delays keep increasing during a video call. What should congestion control usually do?**
   - A. Send more packets immediately
   - B. Disable encryption
   - C. Reduce the sending bitrate **(correct)**
   - Explanation: Growing delay often means queues are building up. Sending less lets the queue drain.

### Sources

- [RFC 3550: RTP and RTCP](https://www.rfc-editor.org/rfc/rfc3550.html)
- [RFC 4585: Extended RTP profile for RTCP feedback](https://www.rfc-editor.org/rfc/rfc4585.html)
- [RFC 8888: RTCP feedback for congestion control](https://www.rfc-editor.org/rfc/rfc8888.html)
- [RFC 5109: Generic forward error correction for RTP](https://www.rfc-editor.org/rfc/rfc5109.html)

## 10. P2P, SFU and MCU topologies

Source: `m10-p2p-sfu-and-mcu-topologies.canvas.tsx`

### Key diagram

`M10Diagram`: three panels of four participants. P2P mesh connects every pair; SFU connects all four to a central forwarding server; MCU connects all four to a central mixing server.

### Simulation and state

`M10Sim`: state `n` participants (2–10, default 4), `tracks` per participant (1–3, default 2), `bitrate` kbps per track (100–2000, step 100, default 500), and `simulcast` (default false). Let `base = tracks * bitrate`. Mesh upload and download per person: `base*(n-1)`. Without simulcast, SFU upload is `base` and download is `base*(n-1)`. With simulcast, SFU upload is `base*(1+0.5+0.25)` and download is `base*(1+(n-2)*0.25)`. MCU upload and download per person are `base`. Server output is `n` times the corresponding download; server input is `n` times the corresponding upload. Show a comparison table, an SVG bar chart of uploads, and total server input. Keep the illustrative-values disclaimer.

### Live playground: data channel chat

Open a WebRTC data channel between two tabs or devices and chat directly over it. Currently a placeholder linking to https://webrtc.jemmy.info.

### Takeaways

- In a peer-to-peer mesh, every participant uploads a separate copy of its media to every other participant.
- An SFU receives one upload from each participant and forwards copies without normally decoding the media.
- An MCU decodes, mixes and re-encodes media, saving receiver bandwidth but using more server processing.
- Simulcast sends several quality layers; the SFU chooses which layer to forward to each receiver.
- SVC puts several quality levels into one scalable encoded stream, allowing selective forwarding of layers.

### Quiz

1. **In a four-person mesh, to how many other participants does each person upload video?**
   - A. One
   - B. Two
   - C. Three **(correct)**
   - Explanation: Each participant in a mesh sends its media directly to every other participant.
2. **What does an SFU normally do with incoming media?**
   - A. Decodes and combines all streams
   - B. Forwards selected streams to receivers **(correct)**
   - C. Stores all media before delivery
   - Explanation: A selective forwarding unit forwards packets to the chosen receivers.
3. **What changes when a sender enables simulcast?**
   - A. It uploads multiple quality versions, increasing its upload **(correct)**
   - B. It uploads nothing
   - C. The SFU must decode every video
   - Explanation: Simulcast increases sender upload in exchange for letting the SFU forward different qualities to different receivers.

### Sources

- [RFC 7667: RTP topologies](https://www.rfc-editor.org/rfc/rfc7667.html)
- [WebRTC for the Curious: Media communication](https://webrtcforthecurious.com/docs/06-media-communication/)
- [LiveKit: Advanced video settings](https://docs.livekit.io/transport/media/advanced/)

## 11. The telephone network

Source: `m11-the-telephone-network.canvas.tsx`

### Key diagram

`M11Key`: sequence diagram across Caller, Carrier, and Your app. SIP INVITE goes toward the app, SIP 200 OK returns, and a two-way line represents RTP audio. The SIP ACK is omitted in this simplified view. `M11Diagram` draws the six-stage zigzag path: Phone → Carrier → SIP trunk → SBC / gateway → Media bridge → App / Voice AI.

### Simulation and state

`M11Sim`: state `step` (default 0) and `answered` (default false). Six steps in `M11_STEPS`: phone dials; carrier routes the call; SIP INVITE over a SIP trunk; session border controller; media bridge; Voice AI answers. Navigating highlights the current stage and the edge leading to it. The call is connected only on the last step, which shows a "Hang up and reset" button returning to the first step.

### Takeaways

- The PSTN is the traditional telephone network; SIP is a signaling protocol used to start, modify and end IP calls.
- A SIP trunk connects an organization's systems to a telephone carrier over IP.
- An SBC or SIP gateway sits at the boundary between networks and controls the connection.
- Twilio and Vonage provide carrier connectivity, phone numbers and related telephony services.
- Running your own WebRTC server does not by itself connect you to the telephone network.

### Quiz

1. **Which SIP message starts a call?**
   - A. BYE
   - B. INVITE **(correct)**
   - C. ACK
   - Explanation: SIP INVITE asks to establish a session. BYE ends it.
2. **What carries the conversation's audio after the call is established?**
   - A. DNS
   - B. Only SIP INVITE messages
   - C. RTP, usually **(correct)**
   - Explanation: SIP negotiates the session, and RTP normally carries the audio.
3. **Why keep a carrier when building your own SFU?**
   - A. To reach ordinary phone numbers on the PSTN **(correct)**
   - B. SFUs cannot forward audio
   - C. Browsers cannot use UDP
   - Explanation: A carrier provides numbers and interconnection with the public telephone network.

### Sources

- [RFC 3261: Session Initiation Protocol](https://www.rfc-editor.org/rfc/rfc3261.html)
- [Twilio: Elastic SIP Trunking](https://www.twilio.com/docs/sip-trunking)
- [Vonage: SIP overview](https://developer.vonage.com/en/sip/overview)
- [FCC: STIR/SHAKEN caller ID authentication](https://www.fcc.gov/call-authentication)
- [FCC: VoIP and 911 service](https://www.fcc.gov/consumers/guides/voip-and-911-service)

## 12. Running WebRTC in production

Source: `m12-running-webrtc-in-production.canvas.tsx`

### Key diagram

`M12Diagram`: Patient → App server (issues room token) → Room directory (room to SFU node) → SFU node → Monitoring. The patient also connects to the SFU node for media.

### Simulation and state

`M12Sim`: one state object `{rooms, drain, next, message}`, initially `rooms = [["A"], ["B"], []]`, no nodes draining, `next = 2`. Three SFU nodes hold up to two rooms each. Create a room places it on the available, non-draining node with the fewest rooms (lowest index on ties), naming rooms with letters; if none has space, show a no-capacity message. Each node has End a room, which removes its first room, and a toggle between Drain node and Return to service. Draining keeps existing rooms but refuses new ones; an empty draining node is shown as safe to stop. Reset restores the cluster. All capacity values are illustrative.

Additional `M12Metrics`: state `p` selects healthy, packet loss, or congestion and displays qualitative round-trip time, loss, and jitter with an explanation and a HIPAA security note.

### Takeaways

- A room is live state on a media server. Drain nodes gradually instead of stopping them during calls.
- Monitor per-call quality, including round-trip time, jitter, packet loss and freezes, using metrics such as WebRTC getStats().
- Give clients short-lived authorization tokens limited to the rooms they may join, and protect public media and TURN ports.
- Systems that handle electronic protected health information need administrative, physical and technical safeguards under the HIPAA Security Rule.
- Limit who can access recordings and transcripts, and define how long they are retained.

### Quiz

1. **What happens when an SFU node starts draining?**
   - A. All active calls immediately end
   - B. Existing calls continue and new rooms go elsewhere **(correct)**
   - C. The node accepts only new rooms
   - Explanation: Draining lets existing calls finish while preventing new rooms from being assigned to that node.
2. **Why is a standard SFU relevant to HIPAA when carrying patient calls?**
   - A. It has access to the media between encrypted connections **(correct)**
   - B. Every UDP server stores video forever
   - C. IP addresses are always medical records
   - Explanation: A standard SFU terminates separate encrypted connections, so it can process the media content.
3. **Which measurement is most useful for investigating choppy audio on one call?**
   - A. Only the app server's HTTP request count
   - B. The DNS name of the website
   - C. Per-call jitter, packet loss and round-trip time **(correct)**
   - Explanation: Media-specific measurements show what happened to that participant's stream.

### Sources

- [LiveKit: Distributed routing and draining](https://docs.livekit.io/transport/self-hosting/distributed/)
- [MDN: RTCPeerConnection.getStats()](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/getStats)
- [eCFR: HIPAA Security Standards for electronic protected health information](https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-164/subpart-C)

## 13. Owning WebRTC at scale: build vs buy

Source: `m13-owning-webrtc-at-scale.canvas.tsx`

### Key diagram

`HttpsFlow` and `WebrtcFlow`: side-by-side HTTPS request flow and WebRTC media flow through an SFU, with a Voice AI agent joining as a participant. Other diagrams: `Topo` (mesh, SFU, MCU), `LayerStacks`, `PacketAnatomy`, `Vendors` (media provider versus telephone carrier), `Hybrid` (in-house media plus carrier SIP trunk), and one diagram per challenge: `UdpLb`, `TurnLadder`, `Drain`, `Fanout`, `Quality`, `Security`, `Observe`.

### Simulation and state

`PubSubCompare id={13}`: the same chat-versus-media simulation and state model as module 6, alongside `PubSubFlow`.

`ChallengePanel`: state `c`, default "udp", selects UDP + LB, TURN, Scaling, Bandwidth, Quality, Security, or On-call, and displays the corresponding diagram and points. Wide screens use a row of buttons; screens or containers up to 519px use a dropdown. `Vendors` and `Hybrid`, plus the capability table, compare buying a managed media service with running an in-house SFU while keeping a telephone carrier. Most sections are collapsible and start closed; "HTTPS vs WebRTC, side by side" starts open.

### Takeaways

- WebRTC media is a long-lived stream, while signaling and services such as Azure Web PubSub carry messages over TCP-based connections.
- Running an SFU means operating public UDP networking, TURN relays, stateful scaling and media quality controls.
- A standard SFU can access media, so patient calls bring the server into HIPAA scope.
- A hybrid design can own the media server while keeping a carrier for telephone connectivity.

### Quiz

1. **A team builds its own SFU. Does that replace a telephone carrier for PSTN calls?**
   - A. Yes, an SFU provides phone numbers
   - B. No, it still needs a carrier or SIP provider **(correct)**
   - C. Only if the SFU uses UDP
   - Explanation: An SFU routes media. A carrier connects the service to the public telephone network.
2. **In a standard SFU deployment, why does the SFU need healthcare safeguards?**
   - A. It can access media because it terminates encryption on each connection **(correct)**
   - B. It only forwards unencrypted IP addresses with no media
   - C. HIPAA applies only to DNS
   - Explanation: Standard SFUs use separate encrypted connections to each endpoint and can process the media.
3. **What should happen before removing an SFU node during deployment?**
   - A. Stop it immediately
   - B. Move every call by deleting its signaling
   - C. Drain it and wait for active calls to end **(correct)**
   - Explanation: Draining avoids interrupting live calls when removing a stateful media node.

### Sources

- [Microsoft Learn: Azure Web PubSub hubs, groups and connections](https://learn.microsoft.com/en-us/azure/azure-web-pubsub/key-concepts)
- [Microsoft Learn: Azure Web PubSub client protocols and negotiation](https://learn.microsoft.com/en-us/azure/azure-web-pubsub/concept-client-protocols)
- [WebRTC for the Curious: connecting (ICE, STUN, TURN)](https://webrtcforthecurious.com/docs/03-connecting/)
- [WebRTC for the Curious: media communication](https://webrtcforthecurious.com/docs/06-media-communication/)
- [RFC 768: User Datagram Protocol (UDP)](https://www.rfc-editor.org/rfc/rfc768.html)
- [RFC 3550: RTP and RTCP](https://www.rfc-editor.org/rfc/rfc3550.html)
- [RFC 3711: Secure Real-time Transport Protocol (SRTP)](https://www.rfc-editor.org/rfc/rfc3711.html)
- [RFC 5764: DTLS extension for SRTP key exchange](https://www.rfc-editor.org/rfc/rfc5764.html)
- [RFC 8445: Interactive Connectivity Establishment (ICE)](https://www.rfc-editor.org/rfc/rfc8445.html)
- [RFC 8656: TURN](https://www.rfc-editor.org/rfc/rfc8656.html)
- [LiveKit: ports and firewall](https://docs.livekit.io/transport/self-hosting/ports-firewall/)
- [LiveKit: Kubernetes and host networking](https://docs.livekit.io/transport/self-hosting/kubernetes/)
- [LiveKit: distributed routing and draining](https://docs.livekit.io/transport/self-hosting/distributed/)
- [LiveKit: end-to-end encryption](https://docs.livekit.io/transport/encryption/)
- [FCC: STIR/SHAKEN caller ID authentication](https://www.fcc.gov/call-authentication)
- [FCC: VoIP and 911 service](https://www.fcc.gov/consumers/guides/voip-and-911-service)
