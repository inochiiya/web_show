(function () {
    "use strict";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function componentError(error) {
        console.error("音乐组件渲染失败", error);
        const state = document.getElementById("musicState");
        if (state) state.textContent = "组件异常";
    }

    function startMusicStatus() {
        const byId = id => document.getElementById(id);
        const cover = byId("songCover");
        const timeline = byId("songTimeline");
        const labels = {
            playing: "播放中", paused: "已暂停", idle: "暂无播放",
            offline: "采集离线", error: "采集异常", estimated: "窗口识别",
            failed: "连接失败", invalid: "数据异常",
        };
        const messages = {
            failed: "暂时无法读取播放状态",
            invalid: "播放数据格式异常",
            error: "正在重新连接",
        };
        let track;
        let poll;
        let timer;
        let request;
        let offset = 0;
        const now = () => Date.now() / 1000 + offset;

        function formatTime(value) {
            const seconds = Math.floor(value);
            return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
        }

        function tick() {
            if (!track) return;
            if (track.online && track.heartbeat && now() - track.heartbeat > 35) {
                render({ status: "offline" });
                return;
            }
            if (timeline.hidden) return;
            const elapsed = track.playing ? Math.max(0, now() - track.position_updated) : 0;
            const position = Math.min(track.duration,
                Math.max(0, track.position + elapsed * (track.playback_rate || 1)));
            byId("songElapsed").textContent = formatTime(position);
            byId("songFill").style.transform = "scaleX(" + position / track.duration + ")";
        }

        cover.onload = () => { cover.hidden = false; };
        cover.onerror = () => {
            cover.hidden = true;
            cover.removeAttribute("src");
        };

        function render(data) {
            if (data.online && data.heartbeat && now() - data.heartbeat > 35) {
                data = { status: "offline" };
            }
            track = data;
            const status = data.status || (!data.online ? "offline" : data.playing ? "playing" : "idle");
            const active = ["playing", "paused", "estimated"].includes(status);
            const title = active ? data.title || data.song : messages[status] || "暂无播放";
            const credits = active ? [data.artist, data.album].filter(Boolean).join(" · ") : "";
            for (const [id, text] of [["nowPlayingSong", title || "暂无播放"],
                ["songCredits", credits], ["musicState", labels[status] || "暂无播放"]]) {
                const element = byId(id);
                if (element.textContent !== text) {
                    element.textContent = text;
                    element.title = text;
                }
            }
            byId("musicPulse").classList.toggle("is-playing", status === "playing");
            const url = active && /^\/now-playing\/current\.jpg\?v=[a-f0-9]{16}$/.test(data.cover)
                ? data.cover : null;
            if (cover.getAttribute("src") !== url) {
                cover.hidden = true;
                if (url) cover.src = url;
                else cover.removeAttribute("src");
            }
            timeline.hidden = !(active && Number.isFinite(data.duration) && data.duration > 0 &&
                Number.isFinite(data.position) && Number.isFinite(data.position_updated));
            if (!timeline.hidden) byId("songDuration").textContent = formatTime(data.duration);
            tick();
        }

        function parseStatus(text) {
            const data = JSON.parse(text);
            if (typeof data?.online !== "boolean" || typeof data.playing !== "boolean" ||
                typeof data.song !== "string" ||
                (data.status != null && !["playing", "paused", "estimated", "idle", "offline", "error"].includes(data.status)) ||
                (data.heartbeat != null && !Number.isFinite(data.heartbeat))) {
                throw new TypeError("歌曲状态字段无效");
            }
            return data;
        }

        function update(data) {
            try {
                render(data);
            } catch (error) {
                track = null;
                componentError(error);
            }
        }

        async function refresh() {
            const controller = new AbortController();
            request = controller;
            const timeout = window.setTimeout(() => controller.abort(), 6000);
            let response;
            let body;
            try {
                response = await fetch("demo-song.json?t=" + Date.now(), {
                    cache: "no-store", signal: controller.signal,
                });
                if (!response.ok) throw new Error("HTTP " + response.status);
                body = await response.text();
            } catch (error) {
                if (request === controller) {
                    console.warn("播放状态请求失败", error);
                    update({ status: "failed" });
                }
                return;
            } finally {
                clearTimeout(timeout);
                if (request === controller) poll = window.setTimeout(refresh, 5000);
            }
            if (request !== controller) return;
            const skew = Date.parse(response.headers.get("Date")) - Date.now();
            offset = Math.abs(skew) > 3000 ? skew / 1000 : 0;
            let data;
            try {
                data = parseStatus(body);
            } catch (error) {
                console.warn("播放状态解析失败", error);
                update({ status: "invalid" });
                return;
            }
            update(data);
        }

        function syncVisibility() {
            clearTimeout(poll);
            clearInterval(timer);
            request?.abort();
            request = null;
            if (document.hidden) return;
            refresh();
            timer = window.setInterval(tick, reducedMotion ? 1000 : 250);
        }

        document.addEventListener("visibilitychange", syncVisibility);
        syncVisibility();
    }

    try {
        startMusicStatus();
    } catch (error) {
        componentError(error);
    }
})();
