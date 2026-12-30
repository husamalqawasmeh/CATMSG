/**
 * Cloudflare Worker + Persistent Durable Object for CatMsg (cats.can-du-ai.com)
 * Serves the web app assets and provides permanent global cross-browser storage
 * for user accounts, passwords, progress snapshots, and channel messages.
 */

const sharedMessagesByChannel = {};
const savedUserDataByKey = {};

const jsonResponse = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-CatMsg-Owner-Auth, X-CatMsg-User-Auth"
    }
  });

export class CatMsgStorageDO {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/userdata") {
      const saveKey = (url.searchParams.get("key") || "abood").toLowerCase().trim();

      if (request.method === "GET") {
        let snapshot = await this.ctx.storage.get(`userdata:${saveKey}`);
        if (!snapshot && saveKey !== "__accounts_registry__") {
          const registry = (await this.ctx.storage.get("userdata:__accounts_registry__")) || {};
          if (registry[saveKey] && registry[saveKey].snapshot) {
            snapshot = registry[saveKey].snapshot;
          }
        }
        return jsonResponse({
          ok: true,
          key: saveKey,
          found: !!snapshot,
          snapshot: snapshot || null
        });
      }

      if (request.method === "POST") {
        try {
          const body = await request.json();
          const nowIso = new Date().toISOString();

          if (saveKey === "__promo_codes_registry__") {
            const existingPromos = (await this.ctx.storage.get("userdata:__promo_codes_registry__")) || {};
            const incomingPromos = (body && typeof body === "object") ? body : {};
            const mergedPromos = {};
            for (const [cKey, incomingEntry] of Object.entries(incomingPromos)) {
              if (!incomingEntry || typeof incomingEntry !== "object" || !incomingEntry.code) continue;
              const prevEntry = existingPromos[cKey] || {};
              const isNewVersion = !!(incomingEntry.codeVersion && incomingEntry.codeVersion !== prevEntry.codeVersion);
              const prevRedeemed = (!isNewVersion && Array.isArray(prevEntry.redeemedBy)) ? prevEntry.redeemedBy : [];
              const nextRedeemed = Array.isArray(incomingEntry.redeemedBy) ? incomingEntry.redeemedBy : [];
              mergedPromos[cKey] = {
                ...(isNewVersion ? {} : prevEntry),
                ...incomingEntry,
                redeemedBy: Array.from(new Set([...prevRedeemed, ...nextRedeemed]))
              };
            }
            await this.ctx.storage.put("userdata:__promo_codes_registry__", mergedPromos);
            return jsonResponse({
              ok: true,
              key: saveKey,
              savedAt: nowIso
            });
          } else if (saveKey === "__referrals_registry__") {
            const existingRef = (await this.ctx.storage.get("userdata:__referrals_registry__")) || { claimedBy: {}, byReferrer: {} };
            const incomingRef = (body && typeof body === "object") ? body : {};
            const mergedClaimedBy = { ...(existingRef.claimedBy && typeof existingRef.claimedBy === "object" ? existingRef.claimedBy : {}) };
            const incomingClaimed = (incomingRef.claimedBy && typeof incomingRef.claimedBy === "object") ? incomingRef.claimedBy : {};
            for (const [rawInvitee, entry] of Object.entries(incomingClaimed)) {
              const invKey = String(rawInvitee || "").toLowerCase().trim();
              if (!invKey || !entry || typeof entry !== "object") continue;
              const refKey = String(entry.referrer || "").toLowerCase().trim();
              if (!refKey || refKey === invKey) continue;
              // First valid claim wins — never allow changing or duplicating a user's referrer
              if (!mergedClaimedBy[invKey]) {
                mergedClaimedBy[invKey] = {
                  referrer: refKey,
                  code: String(entry.code || `MEOW-${refKey.toUpperCase()}`),
                  displayName: String(entry.displayName || invKey),
                  claimedAt: entry.claimedAt || nowIso
                };
              }
            }
            // Rebuild byReferrer canonically from mergedClaimedBy + any legacy entries
            const mergedByReferrer = {};
            const addRefItem = (refKey, item) => {
              const r = String(refKey || "").toLowerCase().trim();
              const u = String((item && item.username) || "").toLowerCase().trim();
              if (!r || !u || r === u) return;
              if (!mergedByReferrer[r]) mergedByReferrer[r] = [];
              if (!mergedByReferrer[r].some(x => x.username === u)) {
                mergedByReferrer[r].push({
                  username: u,
                  displayName: String(item.displayName || u),
                  joinedAt: item.joinedAt || item.claimedAt || nowIso
                });
              }
            };
            const prevByRef = (existingRef.byReferrer && typeof existingRef.byReferrer === "object") ? existingRef.byReferrer : {};
            for (const [rKey, list] of Object.entries(prevByRef)) {
              if (Array.isArray(list)) list.forEach(item => addRefItem(rKey, item));
            }
            for (const [invKey, entry] of Object.entries(mergedClaimedBy)) {
              addRefItem(entry.referrer, {
                username: invKey,
                displayName: entry.displayName || invKey,
                joinedAt: entry.claimedAt || nowIso
              });
            }
            const finalRefData = {
              claimedBy: mergedClaimedBy,
              byReferrer: mergedByReferrer,
              updatedAt: nowIso
            };
            await this.ctx.storage.put("userdata:__referrals_registry__", finalRefData);
            return jsonResponse({
              ok: true,
              key: saveKey,
              savedAt: nowIso,
              snapshot: finalRefData
            });
          } else if (saveKey === "__meows_news__") {
            const existingNews = (await this.ctx.storage.get("userdata:__meows_news__")) || { posts: [], deletedIds: [] };
            const incomingPosts = Array.isArray(body && body.posts) ? body.posts : [];
            const prevDeleted = Array.isArray(existingNews.deletedIds) ? existingNews.deletedIds : [];
            const incomingDeleted = Array.isArray(body && body.deletedIds) ? body.deletedIds : [];
            const restoreIds = new Set(Array.isArray(body && body.restoreIds) ? body.restoreIds : []);
            const deletedIds = new Set([...prevDeleted, ...incomingDeleted]);
            for (const rid of restoreIds) deletedIds.delete(rid);
            if (body && body.clearDeletedIds) {
              deletedIds.clear();
            }
            const map = new Map();
            if (Array.isArray(existingNews.posts)) {
              for (const p of existingNews.posts) {
                if (p && p.id && !deletedIds.has(p.id)) map.set(p.id, p);
              }
            }
            for (const p of incomingPosts) {
              if (p && p.id && !deletedIds.has(p.id)) map.set(p.id, p);
            }
            const sortedPosts = Array.from(map.values()).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
            const finalNews = {
              posts: sortedPosts,
              deletedIds: Array.from(deletedIds),
              updatedAt: nowIso
            };
            await this.ctx.storage.put("userdata:__meows_news__", finalNews);
            return jsonResponse({
              ok: true,
              key: saveKey,
              savedAt: nowIso,
              snapshot: finalNews
            });
          } else if (saveKey === "__hmj_levels__") {
            const existing = (await this.ctx.storage.get("userdata:__hmj_levels__")) || {};
            const map = new Map();
            if (Array.isArray(existing.levels)) {
              for (const lv of existing.levels) {
                if (lv && lv.id) map.set(lv.id, lv);
              }
            }
            const deletedIds = new Set(Array.isArray(body && body.deletedIds) ? body.deletedIds : []);
            for (const delId of deletedIds) map.delete(delId);
            if (Array.isArray(body && body.levels)) {
              for (const lv of body.levels) {
                if (!lv || !lv.id || deletedIds.has(lv.id)) continue;
                const prev = map.get(lv.id);
                if (!prev) {
                  map.set(lv.id, lv);
                } else {
                  const prevTs = prev.updatedAt || prev.createdAt || 0;
                  const nextTs = lv.updatedAt || lv.createdAt || 0;
                  const winner = nextTs >= prevTs ? { ...prev, ...lv } : { ...lv, ...prev };
                  winner.likes = Math.max(prev.likes || 0, lv.likes || 0);
                  winner.plays = Math.max(prev.plays || 0, lv.plays || 0);
                  map.set(lv.id, winner);
                }
              }
            }
            const mergedPayload = {
              updatedAt: Date.now(),
              savedAtServer: nowIso,
              levels: Array.from(map.values())
            };
            await this.ctx.storage.put("userdata:__hmj_levels__", mergedPayload);
            return jsonResponse({
              ok: true,
              key: saveKey,
              savedAt: nowIso,
              count: mergedPayload.levels.length
            });
          } else if (saveKey === "__hmj_lists__") {
            const existing = (await this.ctx.storage.get("userdata:__hmj_lists__")) || {};
            const map = new Map();
            if (Array.isArray(existing.lists)) {
              for (const ls of existing.lists) {
                if (ls && ls.id) map.set(ls.id, ls);
              }
            }
            if (Array.isArray(body && body.lists)) {
              for (const ls of body.lists) {
                if (!ls || !ls.id) continue;
                const prev = map.get(ls.id);
                if (!prev) map.set(ls.id, ls);
                else {
                  map.set(ls.id, {
                    ...prev,
                    ...ls,
                    likes: Math.max(prev.likes || 0, ls.likes || 0)
                  });
                }
              }
            }
            const mergedPayload = {
              updatedAt: Date.now(),
              savedAtServer: nowIso,
              lists: Array.from(map.values())
            };
            await this.ctx.storage.put("userdata:__hmj_lists__", mergedPayload);
            return jsonResponse({
              ok: true,
              key: saveKey,
              savedAt: nowIso,
              count: mergedPayload.lists.length
            });
          } else if (saveKey === "__accounts_registry__") {
            const existingRegistry = (await this.ctx.storage.get("userdata:__accounts_registry__")) || {};
            const mergedRegistry = { ...existingRegistry };

            for (const [rawUser, incomingAcc] of Object.entries(body || {})) {
              if (!incomingAcc || typeof incomingAcc !== "object") continue;
              const uKey = rawUser.toLowerCase().trim();
              const prevAcc = mergedRegistry[uKey] || {};
              const resolvedPassword = incomingAcc.password || prevAcc.password || "";
              const prevPhone = prevAcc.phoneNumber || (prevAcc.snapshot && prevAcc.snapshot.currentUser && prevAcc.snapshot.currentUser.phoneNumber) || "";
              const incomingPhone = incomingAcc.phoneNumber || (incomingAcc.snapshot && incomingAcc.snapshot.currentUser && incomingAcc.snapshot.currentUser.phoneNumber) || "";
              const resolvedPhone = incomingPhone || prevPhone || "";
              const mergedSnap = incomingAcc.snapshot
                ? {
                    ...incomingAcc.snapshot,
                    currentUser: incomingAcc.snapshot.currentUser
                      ? {
                          ...incomingAcc.snapshot.currentUser,
                          phoneNumber: (incomingAcc.snapshot.currentUser.phoneNumber || resolvedPhone || "")
                        }
                      : incomingAcc.snapshot.currentUser,
                    savedAtServer: nowIso
                  }
                : prevAcc.snapshot;
              mergedRegistry[uKey] = {
                ...prevAcc,
                ...incomingAcc,
                username: uKey,
                password: resolvedPassword,
                phoneNumber: resolvedPhone,
                snapshot: mergedSnap,
                savedAtServer: nowIso
              };
              if (mergedSnap) {
                await this.ctx.storage.put(`userdata:${uKey}`, mergedSnap);
              }
            }

            await this.ctx.storage.put("userdata:__accounts_registry__", mergedRegistry);
            return jsonResponse({
              ok: true,
              key: saveKey,
              savedAt: nowIso
            });
          } else {
            const existingUserRec = (await this.ctx.storage.get(`userdata:${saveKey}`)) || {};
            const prevUserPhone = (existingUserRec.currentUser && existingUserRec.currentUser.phoneNumber) || "";
            const nextUserPhone = (body && body.currentUser && typeof body.currentUser.phoneNumber === "string" && body.currentUser.phoneNumber.trim())
              ? body.currentUser.phoneNumber.trim()
              : prevUserPhone;
            const record = {
              ...body,
              ...(body && body.currentUser ? {
                currentUser: {
                  ...body.currentUser,
                  phoneNumber: nextUserPhone
                }
              } : {}),
              savedAtServer: nowIso
            };
            await this.ctx.storage.put(`userdata:${saveKey}`, record);

            // Also keep __accounts_registry__ snapshot in sync for cross-browser login
            const existingRegistry = (await this.ctx.storage.get("userdata:__accounts_registry__")) || {};
            const prevAcc = existingRegistry[saveKey] || {};
            existingRegistry[saveKey] = {
              ...prevAcc,
              username: saveKey,
              displayName: (body.currentUser && body.currentUser.displayName) || prevAcc.displayName || saveKey,
              avatarEmoji: (body.currentUser && body.currentUser.avatarEmoji) || prevAcc.avatarEmoji || "🐱",
              isOwner: !!(body.currentUser && body.currentUser.isOwner) || !!prevAcc.isOwner,
              password: body.accountPassword || prevAcc.password || "",
              googleEmail: (body.currentUser && body.currentUser.googleEmail) || prevAcc.googleEmail || "",
              phoneNumber: nextUserPhone || prevAcc.phoneNumber || "",
              lastSavedAt: body.savedAt || nowIso,
              savedAtServer: nowIso,
              snapshot: record
            };
            await this.ctx.storage.put("userdata:__accounts_registry__", existingRegistry);

            return jsonResponse({
              ok: true,
              key: saveKey,
              savedAt: nowIso
            });
          }
        } catch (err) {
          return jsonResponse({ ok: false, error: String(err) }, 400);
        }
      }
    }

    if (url.pathname === "/messages") {
      const channelId = url.searchParams.get("channelId") || "chan_general_meows";
      if (request.method === "GET") {
        const list = (await this.ctx.storage.get(`messages:${channelId}`)) || [];
        return jsonResponse({
          ok: true,
          channelId,
          messages: list
        });
      }
      if (request.method === "POST") {
        try {
          const body = await request.json();
          const list = (await this.ctx.storage.get(`messages:${channelId}`)) || [];
          const existingIdx = (body && body.id) ? list.findIndex(m => m && m.id === body.id) : -1;
          if (existingIdx >= 0) {
            list[existingIdx] = body;
          } else {
            list.push(body);
            if (list.length > 200) list.shift();
          }
          await this.ctx.storage.put(`messages:${channelId}`, list);
          return jsonResponse({ ok: true, message: body });
        } catch (err) {
          return jsonResponse({ ok: false, error: String(err) }, 400);
        }
      }
    }

    return jsonResponse({ ok: false, error: "Not found" }, 404);
  }
}

async function callSupabaseStorage(env, action, queryParamName, queryParamVal, method = "GET", bodyText = null) {
  if (!env.SUPABASE_EDGE_URL || !env.CATMSG_SUPABASE_TOKEN) return null;
  try {
    const targetUrl = `${env.SUPABASE_EDGE_URL}?action=${encodeURIComponent(action)}&${encodeURIComponent(queryParamName)}=${encodeURIComponent(queryParamVal)}`;
    const headers = {
      "x-catmsg-key": env.CATMSG_SUPABASE_TOKEN
    };
    if (bodyText !== null) {
      headers["Content-Type"] = "application/json";
    }
    const res = await fetch(targetUrl, {
      method,
      headers,
      body: bodyText
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function getStoredOwnerPassword(env) {
  try {
    const supaOwner = await callSupabaseStorage(env, "userdata", "key", "abood", "GET");
    if (supaOwner && supaOwner.found && supaOwner.snapshot) {
      const p = supaOwner.snapshot.accountPassword || (supaOwner.snapshot.currentUser && supaOwner.snapshot.currentUser.accountPassword) || "";
      if (p) return String(p);
    }
  } catch (e) {}
  if (env.CATMSG_STORE) {
    try {
      const id = env.CATMSG_STORE.idFromName("global-catmsg-store-v1");
      const stub = env.CATMSG_STORE.get(id);
      const doRes = await stub.fetch(new Request("https://internal/userdata?key=abood", { method: "GET" }));
      const doJson = await doRes.json();
      if (doJson && doJson.found && doJson.snapshot) {
        const p = doJson.snapshot.accountPassword || (doJson.snapshot.currentUser && doJson.snapshot.currentUser.accountPassword) || "";
        if (p) return String(p);
      }
      const regRes = await stub.fetch(new Request("https://internal/userdata?key=__accounts_registry__", { method: "GET" }));
      const regJson = await regRes.json();
      const abAcc = regJson && regJson.snapshot && (regJson.snapshot.abood || regJson.snapshot.captain_purr);
      if (abAcc) {
        const p = abAcc.password || (abAcc.snapshot && (abAcc.snapshot.accountPassword || (abAcc.snapshot.currentUser && abAcc.snapshot.currentUser.accountPassword))) || "";
        if (p) return String(p);
      }
    } catch (e) {}
  }
  return "";
}

function stripPhoneFromSnapshot(snap) {
  if (!snap || typeof snap !== "object") return snap;
  if (!snap.currentUser || typeof snap.currentUser !== "object") return snap;
  const cleanedUser = { ...snap.currentUser };
  delete cleanedUser.phoneNumber;
  return { ...snap, currentUser: cleanedUser };
}

function sanitizeUserDataPayload(payload, saveKey, isVerifiedOwner, userAuth) {
  if (!payload || !payload.snapshot || typeof payload.snapshot !== "object") return payload;
  if (isVerifiedOwner) return payload;

  if (saveKey === "__accounts_registry__") {
    const cleanedReg = {};
    for (const [k, acc] of Object.entries(payload.snapshot)) {
      if (acc && typeof acc === "object") {
        const nextAcc = { ...acc };
        delete nextAcc.phoneNumber;
        if (nextAcc.snapshot) {
          nextAcc.snapshot = stripPhoneFromSnapshot(nextAcc.snapshot);
        }
        cleanedReg[k] = nextAcc;
      } else {
        cleanedReg[k] = acc;
      }
    }
    return { ...payload, snapshot: cleanedReg };
  }

  if (!saveKey.startsWith("__")) {
    const snap = payload.snapshot;
    const storedPwd = String(snap.accountPassword || (snap.currentUser && snap.currentUser.accountPassword) || "");
    const isVerifiedSelf = !!(userAuth && storedPwd && userAuth === storedPwd);
    if (!isVerifiedSelf) {
      return { ...payload, snapshot: stripPhoneFromSnapshot(snap) };
    }
  }

  return payload;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return jsonResponse({ ok: true });
    }

    if (url.pathname === "/api/health") {
      const hasSupabase = !!(env.SUPABASE_EDGE_URL && env.CATMSG_SUPABASE_TOKEN);
      return jsonResponse({
        ok: true,
        app: "CatMsg (PurrCord)",
        domain: "cats.can-du-ai.com",
        ai: !!env.AI,
        storage: hasSupabase ? "Supabase Postgres + Cloudflare Durable Objects" : "Cloudflare Durable Objects"
      });
    }

    if (url.pathname === "/api/meow-ai" && request.method === "POST") {
      try {
        const body = await request.json();
        const userMessage = String((body && body.message) || "").trim();
        const userName = String((body && body.userName) || "friend").trim();
        const lang = String((body && body.lang) || "en").trim();
        const history = Array.isArray(body && body.history) ? body.history.slice(-8) : [];

        if (!userMessage) {
          return jsonResponse({ ok: false, error: "Empty message" }, 400);
        }

        const systemPrompt = [
          "You are Meow AI, the official AI assistant inside CatMsg (PurrCord) at https://cats.can-du-ai.com, created by Owner @abood.",
          "STYLE RULES (VERY IMPORTANT):",
          "- Answer the user's EXACT question FIRST, directly and concisely like ChatGPT. Never dump an unrelated overview or feature list.",
          "- Use clean formatting: short paragraphs, **bold** for key terms, and bullet points only when listing multiple items.",
          "- End with ONE short, funny cat joke on its own line starting with 😹 (unless the user explicitly asks you not to).",
          "- Reply in the same language the user writes in (English, Arabic, Chinese, Russian, etc.).",
          "- Current user's name: " + userName + ". Preferred UI language: " + lang + ".",
          "",
          "ACCURATE CATMSG WEBSITE FACTS (use ONLY when relevant to the question):",
          "- Owner / Creator: @abood (Castle Owner & CEO). Has the Cat CEO Panel (manage badges, give coins/bucks/subscriptions, create secret codes, post Meows news, view owner-only phone numbers).",
          "- Quests & MeowCoin Shop (left rail): earn MeowCoins, Daily Kitten Puzzle (+5 coins/day), Discord & YouTube social links (+20 coins each), buy Profile Banners, Profile Frames (clean glowing rings, no emojis), Badges, and Whiteboard Markers.",
          "- Secret Codes: created by @abood in Cat CEO Panel, can reward MeowCoins, Meow Bucks, and Hyper Meow Jump Fish. Redeem in Quests & MeowCoin Shop, HMJ Fish Shop, or The Challenge Vault.",
          "- Hyper Meow Jump (in Apps & Activities): Geometry Dash-style rhythm game with Main Levels, Console Story (fix Pixel's console for Flying Gamer Cat skin + 100 Fish + badge), Gauntlets, The Challenge, Online Levels (5 Fish per star), Lists, Level Editor, global Leaderboard (Stars, Diamonds, Fish, Creator Points), Icons & Fish Shop.",
          "- Rolling Cat (Ball) gamemode: tap on floor/ceiling/block to flip gravity. Complete the Starter Cat Pack list to unlock the Orange Smiling Rolling Cat skin.",
          "- Diamonds in Hyper Meow Jump: earned from Daily Quests (3 random quests/day: 1 Easy=+1, 1 Normal=+2, 1 Hard=+3, plus +5 Bonus for all 3), Daily Fish Shop Reward (+2 Diamonds/day manual claim), and Meow Extreme Training list (+10 Diamonds).",
          "- Rtzcatmeow's Basement (in Hyper Meow Jump): requires beating THE CHALLENGE and having 20+ Diamonds. Rewards the exclusive Smiling Cat Cube icon and unlocks Basement Diamond Shops (skins & trails).",
          "- Referral Program: format MEOW-USERNAME-XXXX (4-digit random persistent PIN per account).",
          "- Special stackable badges: ✅ Verified (from captcha or Owner), 🌟 Early Supporter, 🏆 Event Winner (ONLY awarded by @abood), 👑 Supreme Loaf, Meow Bucks. All badges can be equipped/unequipped.",
          "- Advanced Cat House Settings (gear icon next to Cat House name): Overview & Server Picture upload, Onboarding, Community Server Applications (users apply, Owner confirms), Roles & Member Permissions, Fun Bots (/roll, /8ball, /catfact, /meme, /play, /trivia), Moderation (Auto-Mod, Slow Mode, Mute, Audit Log).",
          "- Account Settings (bottom-left gear icon): change name, avatar, banner, frame, language (English/Arabic/Chinese/Russian), private phone number (visible only to Owner @abood), and Sign Out."
        ].join("\n");

        const messages = [{ role: "system", content: systemPrompt }];
        for (const h of history) {
          if (!h || !h.content) continue;
          messages.push({
            role: h.role === "assistant" ? "assistant" : "user",
            content: String(h.content).slice(0, 600)
          });
        }
        messages.push({ role: "user", content: userMessage.slice(0, 1000) });

        if (!env.AI || typeof env.AI.run !== "function") {
          return jsonResponse({ ok: false, error: "AI binding not available" }, 503);
        }

        const modelCandidates = [
          "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
          "@cf/meta/llama-3.2-3b-instruct",
          "@cf/meta/llama-4-scout-17b-16e-instruct",
          "@cf/google/gemma-3-12b-it"
        ];
        let reply = "";
        let usedModel = "";
        let lastErr = null;
        for (const modelId of modelCandidates) {
          try {
            const aiResult = await env.AI.run(modelId, {
              messages,
              max_tokens: 320,
              temperature: 0.7
            });
            const cand = (aiResult && (aiResult.response || (aiResult.result && aiResult.result.response)))
              ? String(aiResult.response || aiResult.result.response).trim()
              : "";
            if (cand) {
              reply = cand;
              usedModel = modelId;
              break;
            }
          } catch (e) {
            lastErr = e;
          }
        }

        if (!reply) {
          return jsonResponse({ ok: false, error: lastErr ? String(lastErr) : "Empty AI response" }, 502);
        }

        return jsonResponse({ ok: true, reply, model: usedModel });
      } catch (err) {
        return jsonResponse({ ok: false, error: String(err) }, 500);
      }
    }

    if (url.pathname === "/api/userdata") {
      const saveKey = (url.searchParams.get("key") || "abood").toLowerCase().trim();

      if (request.method === "GET") {
        const ownerAuth = (request.headers.get("X-CatMsg-Owner-Auth") || "").trim();
        const userAuth = (request.headers.get("X-CatMsg-User-Auth") || "").trim();
        let isVerifiedOwner = false;
        if (ownerAuth) {
          const storedOwnerPwd = await getStoredOwnerPassword(env);
          isVerifiedOwner = !!(storedOwnerPwd && ownerAuth === storedOwnerPwd);
        }

        const supaData = await callSupabaseStorage(env, "userdata", "key", saveKey, "GET");
        if (supaData && supaData.found) {
          return jsonResponse(sanitizeUserDataPayload(supaData, saveKey, isVerifiedOwner, userAuth));
        }

        if (env.CATMSG_STORE) {
          try {
            const id = env.CATMSG_STORE.idFromName("global-catmsg-store-v1");
            const stub = env.CATMSG_STORE.get(id);
            const doUrl = new URL(request.url);
            doUrl.pathname = "/userdata";
            const doRes = await stub.fetch(new Request(doUrl.toString(), { method: "GET" }));
            const doJson = await doRes.json();
            if (doJson && doJson.found && doJson.snapshot) {
              // Automatically backfill legacy Durable Object snapshot into Supabase Postgres
              if (env.SUPABASE_EDGE_URL && env.CATMSG_SUPABASE_TOKEN) {
                const backfillPromise = callSupabaseStorage(env, "userdata", "key", saveKey, "POST", JSON.stringify(doJson.snapshot));
                if (ctx && typeof ctx.waitUntil === "function") {
                  ctx.waitUntil(backfillPromise);
                }
              }
              return jsonResponse(sanitizeUserDataPayload(doJson, saveKey, isVerifiedOwner, userAuth));
            }
            if (supaData) return jsonResponse(sanitizeUserDataPayload(supaData, saveKey, isVerifiedOwner, userAuth));
            return jsonResponse(sanitizeUserDataPayload(doJson, saveKey, isVerifiedOwner, userAuth));
          } catch (e) {}
        }

        if (supaData) return jsonResponse(sanitizeUserDataPayload(supaData, saveKey, isVerifiedOwner, userAuth));
        const snapshot = savedUserDataByKey[saveKey] || null;
        return jsonResponse(sanitizeUserDataPayload({ ok: true, key: saveKey, found: !!snapshot, snapshot }, saveKey, isVerifiedOwner, userAuth));
      }

      if (request.method === "POST") {
        try {
          let bodyText = await request.text();
          // Preserve existing stored phone numbers if a non-owner posts __accounts_registry__ without them
          if (saveKey === "__accounts_registry__") {
            try {
              const incomingObj = JSON.parse(bodyText);
              const existingSupa = await callSupabaseStorage(env, "userdata", "key", "__accounts_registry__", "GET");
              const existingReg = (existingSupa && existingSupa.found && existingSupa.snapshot && typeof existingSupa.snapshot === "object") ? existingSupa.snapshot : {};
              if (incomingObj && typeof incomingObj === "object") {
                for (const [k, acc] of Object.entries(incomingObj)) {
                  if (!acc || typeof acc !== "object") continue;
                  const prev = existingReg[k] || existingReg[k.toLowerCase()];
                  if (!prev || typeof prev !== "object") continue;
                  const prevPhone = prev.phoneNumber || (prev.snapshot && prev.snapshot.currentUser && prev.snapshot.currentUser.phoneNumber) || "";
                  const curPhone = acc.phoneNumber || (acc.snapshot && acc.snapshot.currentUser && acc.snapshot.currentUser.phoneNumber) || "";
                  if (!curPhone && prevPhone) {
                    acc.phoneNumber = prevPhone;
                    if (acc.snapshot && acc.snapshot.currentUser) {
                      acc.snapshot.currentUser.phoneNumber = prevPhone;
                    }
                  }
                }
                bodyText = JSON.stringify(incomingObj);
              }
            } catch (e) {}
          }
          const supaRes = await callSupabaseStorage(env, "userdata", "key", saveKey, "POST", bodyText);

          let doJson = null;
          if (env.CATMSG_STORE) {
            try {
              const id = env.CATMSG_STORE.idFromName("global-catmsg-store-v1");
              const stub = env.CATMSG_STORE.get(id);
              const doUrl = new URL(request.url);
              doUrl.pathname = "/userdata";
              const doRes = await stub.fetch(new Request(doUrl.toString(), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: bodyText
              }));
              doJson = await doRes.json();
            } catch (e) {}
          }

          if (supaRes && supaRes.ok) return jsonResponse(supaRes);
          if (doJson && doJson.ok) return jsonResponse(doJson);

          const body = JSON.parse(bodyText);
          savedUserDataByKey[saveKey] = {
            ...body,
            savedAtServer: new Date().toISOString()
          };
          return jsonResponse({
            ok: true,
            key: saveKey,
            savedAt: savedUserDataByKey[saveKey].savedAtServer
          });
        } catch (err) {
          return jsonResponse({ ok: false, error: String(err) }, 400);
        }
      }
    }

    if (url.pathname === "/api/messages") {
      const channelId = url.searchParams.get("channelId") || "chan_general_meows";

      if (request.method === "GET") {
        const supaMsgs = await callSupabaseStorage(env, "messages", "channelId", channelId, "GET");
        if (supaMsgs && supaMsgs.ok && Array.isArray(supaMsgs.messages) && supaMsgs.messages.length > 0) {
          return jsonResponse(supaMsgs);
        }

        if (env.CATMSG_STORE) {
          try {
            const id = env.CATMSG_STORE.idFromName("global-catmsg-store-v1");
            const stub = env.CATMSG_STORE.get(id);
            const doUrl = new URL(request.url);
            doUrl.pathname = "/messages";
            const doRes = await stub.fetch(new Request(doUrl.toString(), { method: "GET" }));
            const doJson = await doRes.json();
            if (doJson && Array.isArray(doJson.messages) && doJson.messages.length > 0) {
              return jsonResponse(doJson);
            }
          } catch (e) {}
        }

        if (supaMsgs && supaMsgs.ok) return jsonResponse(supaMsgs);
        return jsonResponse({
          ok: true,
          channelId,
          messages: sharedMessagesByChannel[channelId] || []
        });
      }

      if (request.method === "POST") {
        try {
          const bodyText = await request.text();
          const supaRes = await callSupabaseStorage(env, "messages", "channelId", channelId, "POST", bodyText);

          let doJson = null;
          if (env.CATMSG_STORE) {
            try {
              const id = env.CATMSG_STORE.idFromName("global-catmsg-store-v1");
              const stub = env.CATMSG_STORE.get(id);
              const doUrl = new URL(request.url);
              doUrl.pathname = "/messages";
              const doRes = await stub.fetch(new Request(doUrl.toString(), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: bodyText
              }));
              doJson = await doRes.json();
            } catch (e) {}
          }

          if (supaRes && supaRes.ok) return jsonResponse(supaRes);
          if (doJson && doJson.ok) return jsonResponse(doJson);

          const body = JSON.parse(bodyText);
          if (!sharedMessagesByChannel[channelId]) {
            sharedMessagesByChannel[channelId] = [];
          }
          const existingIdx = (body && body.id) ? sharedMessagesByChannel[channelId].findIndex(m => m && m.id === body.id) : -1;
          if (existingIdx >= 0) {
            sharedMessagesByChannel[channelId][existingIdx] = body;
          } else {
            sharedMessagesByChannel[channelId].push(body);
            if (sharedMessagesByChannel[channelId].length > 200) {
              sharedMessagesByChannel[channelId].shift();
            }
          }
          return jsonResponse({ ok: true, message: body });
        } catch (err) {
          return jsonResponse({ ok: false, error: String(err) }, 400);
        }
      }
    }

    return env.ASSETS.fetch(request);
  }
};
