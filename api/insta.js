export default async function handler(req, res) {
    const start = Date.now();

    const branding = {
        Developer: {
            Name: "Seong Je Gium",
            Owner: "https://t.me/SeongEra",
            "TG Channel": "https://t.me/black_hats_Op"
        },
        tool: "SeongXInstaDL"
    };

    function send(status, data) {
        res.setHeader(
            "Content-Type",
            "application/json; charset=utf-8"
        );

        res.setHeader("Cache-Control", "no-store");

        return res.status(status).send(
            JSON.stringify(data, null, 4)
        );
    }

    try {
        const request = new URL(req.url, "http://localhost");
        const link = request.searchParams.get("link");

        if (!link) {
            return send(200, {
                ...branding,
                success: true,
                status: "Online",
                usage: "/api/insta?link=INSTAGRAM_URL"
            });
        }

        const target = new URL(link);

        if (
            target.protocol !== "https:" ||
            !["instagram.com", "www.instagram.com"]
                .includes(target.hostname)
        ) {
            return send(400, {
                ...branding,
                success: false,
                message: "Invalid Instagram URL."
            });
        }

        const endpoint = process.env.MEDIA_API_URL;
        const key = process.env.MEDIA_API_KEY;

        if (!endpoint || !key) {
            return send(503, {
                ...branding,
                success: false,
                message: "Media provider not configured."
            });
        }

        const upstream = new URL(endpoint);

        upstream.searchParams.set("url", link);
        upstream.searchParams.set("key", key);

        const response = await fetch(upstream, {
            signal: AbortSignal.timeout(20000),
            redirect: "error"
        });

        const result = await response.json();

        return send(response.ok ? 200 : 502, {
            ...branding,
            success: response.ok && result.success === true,
            message: response.ok
                ? "Media request completed."
                : "Media provider unavailable.",
            count: Array.isArray(result.data)
                ? result.data.length
                : 0,
            data: result.data || [],
            "Request At": {
                timestamp: new Date().toISOString(),
                timelapse: `${Date.now() - start} ms`
            }
        });

    } catch {
        return send(502, {
            ...branding,
            success: false,
            message: "Unable to process request."
        });
    }
    }
