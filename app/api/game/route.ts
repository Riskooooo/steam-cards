export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const id = searchParams.get("id") || "2359390";
  const status = searchParams.get("status") || "available";

  const statuses: Record<string, { label: string; color: string }> = {
    available: { label: "AVAILABLE", color: "#22c55e" },
    development: { label: "IN DEVELOPMENT", color: "#a78bfa" },
    coming: { label: "COMING SOON", color: "#f59e0b" },
  };

  const badge = statuses[status] || statuses.available;

  // Retrieve Steam capsule
  const customImage = searchParams.get("image");

    const imageUrl = customImage
    ? customImage
    : `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${encodeURIComponent(id)}/header.jpg`;

    const response = await fetch(imageUrl);

  if (!response.ok) {
    return new Response("Steam image not found", { status: 404 });
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  const image = `data:image/jpeg;base64,${buffer.toString("base64")}`;

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg"
       width="460" height="215" viewBox="0 0 460 215">

    <defs>
      <clipPath id="rounded">
        <rect width="460" height="215" rx="12"/>
      </clipPath>
      <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
        <feGaussianBlur stdDeviation="5"/>
      </filter>
    </defs>

    <rect x="5" y="6" width="450" height="207"
          rx="12" fill="#000000" opacity="0.22"
          filter="url(#shadow)"/>

    <g clip-path="url(#rounded)">
      <image href="${image}"
             width="460" height="215"
             preserveAspectRatio="xMidYMid slice"/>

      <rect x="13" y="13" width="${badge.label.length * 7.5 + 35}"
            height="31" rx="15.5"
            fill="#111318" fill-opacity="0.88"/>

      <circle cx="27" cy="28.5" r="4" fill="${badge.color}"/>

      <text x="38" y="32"
            fill="${badge.color}"
            font-family="Arial, sans-serif"
            font-size="11"
            font-weight="700"
            letter-spacing="0.4">
        ${badge.label}
      </text>
    </g>

    <rect x="0.5" y="0.5" width="459" height="214"
          rx="11.5" fill="none"
          stroke="#FFFFFF" stroke-opacity="0.12"/>
  </svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}