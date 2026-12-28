import { rates } from "@/lib/rates";
import {
  Frame,
  GOLD,
  GOLD_SOFT,
  NAVY,
  NAVY_SOFT,
  SILVER,
  cardRoot,
  logoSrc,
  renderCard,
} from "@/lib/share-card";

// The picture WhatsApp / Facebook show when the gold-rate link is shared.
// It is drawn again at every site build, so it always carries the latest rate.
export const dynamic = "force-static";

const shortLabel: Record<string, string> = {
  gold24k: "GOLD 24K",
  gold22k: "GOLD 22K",
  gold20k: "GOLD 20K",
  gold18k: "GOLD 18K",
  silver: "SILVER",
};

export async function GET() {
  const logo = await logoSrc();

  const byId = (id: string) => rates.items.find((item) => item.id === id);
  const heroes = [byId("gold22k"), byId("gold24k")].filter(
    Boolean,
  ) as typeof rates.items;
  const others = [byId("gold20k"), byId("gold18k"), byId("silver")].filter(
    Boolean,
  ) as typeof rates.items;
  const showRates = rates.available && heroes.length > 0;

  return renderCard(
    <div style={cardRoot}>
      <Frame />

      {/* left: logo */}
      <div
        style={{
          width: 400,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingLeft: 30,
        }}
      >
        <div
          style={{
            fontSize: 18,
            letterSpacing: 3,
            color: SILVER,
            marginBottom: -4,
            whiteSpace: "nowrap",
          }}
        >
          SHARDA PRASAD BITAWAN SAO
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={370} height={370} alt="" />
        <div
          style={{
            fontSize: 20,
            letterSpacing: 3,
            color: GOLD_SOFT,
            marginTop: -4,
          }}
        >
          SARAFA BAZAR · CHAMPA
        </div>
      </div>

      {/* right: rates */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 64px 0 26px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontFamily: "Cormorant",
                fontSize: 34,
                color: SILVER,
                marginBottom: -6,
              }}
            >
              Aaj ka Bhav
            </div>
            <div style={{ fontFamily: "Playfair", fontSize: 58, color: GOLD }}>
              Today’s Rate
            </div>
          </div>
          {showRates && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  display: "flex",
                  background: GOLD,
                  color: NAVY,
                  fontSize: 28,
                  padding: "4px 20px",
                  borderRadius: 999,
                }}
              >
                {rates.date}
              </div>
              <div style={{ fontSize: 20, color: SILVER, marginTop: 6 }}>
                {`updated ${rates.time}`}
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            height: 2,
            background: GOLD_SOFT,
            opacity: 0.6,
            margin: "14px 0 20px",
          }}
        />

        {showRates ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", gap: 20 }}>
              {heroes.map((item) => (
                <div
                  key={item.id}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    border: `2px solid ${GOLD_SOFT}`,
                    borderRadius: 16,
                    padding: "12px 22px 14px",
                    background: NAVY_SOFT,
                  }}
                >
                  <div
                    style={{ fontSize: 24, letterSpacing: 3, color: SILVER }}
                  >
                    {shortLabel[item.id] ?? item.label.toUpperCase()}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      fontSize: 66,
                      color: GOLD,
                      lineHeight: 1.15,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "Playfair",
                        fontSize: 50,
                        marginRight: 6,
                      }}
                    >
                      ₹
                    </span>
                    <span>{item.rate.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 20, marginTop: 18 }}>
              {others.map((item) => (
                <div
                  key={item.id}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    borderLeft: `3px solid ${item.id === "silver" ? SILVER : GOLD_SOFT}`,
                    paddingLeft: 14,
                  }}
                >
                  <div
                    style={{ fontSize: 20, letterSpacing: 3, color: SILVER }}
                  >
                    {shortLabel[item.id] ?? item.label.toUpperCase()}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      fontSize: 40,
                      color: item.id === "silver" ? "#fff" : GOLD,
                      lineHeight: 1.15,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "Playfair",
                        fontSize: 31,
                        marginRight: 4,
                      }}
                    >
                      ₹
                    </span>
                    <span>{item.rate.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div
            style={{
              fontFamily: "Playfair",
              fontSize: 46,
              color: "#fff",
              lineHeight: 1.3,
            }}
          >
            Gold & Silver rate, updated through the day
          </div>
        )}

        <div
          style={{
            display: "flex",
            fontSize: 21,
            letterSpacing: 2,
            color: SILVER,
            marginTop: 22,
          }}
        >
          {`${showRates ? "PER 10 GM  ·  " : ""}BIS HALLMARKED  ·  SINCE 1988`}
        </div>
      </div>
    </div>,
  );
}
