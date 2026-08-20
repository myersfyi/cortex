import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
import numpy as np

INDIGO, PINK, AMBER = "#4F52C9", "#E8698A", "#C08A2E"
INK, INK2, MUTED = "#1F2430", "#4A5060", "#8A90A0"
SURFACE, GRID = "#FFFFFF", "#E6E8EE"
COST = "#3A3F4B"

M = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
sub = np.array([0,150,299,499,798,1198,1697,2295,2994,3792,4741,5988])
gym = np.array([0,0,0,100,100,200,200,300,300,400,400,500])
tr  = np.array([0,0,0,0,100,160,240,300,400,500,600,700])
opex= np.array([1108,1130,1253,1333,1478,1588,1763,1902,2107,2277,2569,2756])
rev = sub+gym+tr
x = np.arange(12)

plt.rcParams.update({"font.family":"DejaVu Sans","axes.linewidth":0.8})

def frame(ax):
    for s in ("top","right","left"): ax.spines[s].set_visible(False)
    ax.spines["bottom"].set_color(GRID)
    ax.tick_params(length=0, colors=INK2, labelsize=11)
    ax.set_axisbelow(True)
    ax.yaxis.grid(True, color=GRID, lw=0.8)
    ax.xaxis.grid(False)

# ---------------------------------------------------------------- CHART A
fig, ax = plt.subplots(figsize=(10,5.6), dpi=200, facecolor=SURFACE)
ax.set_facecolor(SURFACE)
frame(ax)

b0 = np.zeros(12); b1 = sub; b2 = sub+tr; b3 = sub+tr+gym
ax.fill_between(x,b0,b1,color=INDIGO,lw=0)
ax.fill_between(x,b1,b2,color=AMBER,lw=0)
ax.fill_between(x,b2,b3,color=PINK,lw=0)
# 2px surface separators between stacked bands
ax.plot(x,b1,color=SURFACE,lw=2); ax.plot(x,b2,color=SURFACE,lw=2)

ax.plot(x,opex,color=COST,lw=2.5,ls=(0,(5,2)),zorder=5)

# break-even marker
ax.axvline(6, color=MUTED, lw=1, ls=(0,(2,3)), zorder=1)
ax.annotate("Break-even\nmonth 7", xy=(6, 2137), xytext=(4.15, 4750),
            color=INK, fontsize=11.5, fontweight="bold", ha="center", linespacing=1.35,
            arrowprops=dict(arrowstyle="-", color=MUTED, lw=1.2,
                            connectionstyle="angle3,angleA=0,angleB=90"))
ax.plot([6],[2137], "o", ms=9, mfc=SURFACE, mec=COST, mew=2.5, zorder=6)

ax.annotate("$7,188\nrevenue", xy=(11, 7188), xytext=(11.35, 6850),
            color=INK, fontsize=11.5, fontweight="bold", va="center", linespacing=1.3)
ax.annotate("$2,756\ncosts", xy=(11, 2756), xytext=(11.35, 2500),
            color=COST, fontsize=11.5, fontweight="bold", va="center", linespacing=1.3)

ax.set_xticks(x); ax.set_xticklabels(M)
ax.set_yticks([0,2000,4000,6000,8000])
ax.set_yticklabels(["$0","$2,000","$4,000","$6,000","$8,000"])
ax.set_xlim(-0.3,13.6); ax.set_ylim(0,8200)
ax.set_title("Monthly revenue passes monthly costs in month 7",
             fontsize=16.5, fontweight="bold", color=INK, pad=34, loc="left", x=-0.055)

handles = [Rectangle((0,0),1,1,fc=INDIGO), Rectangle((0,0),1,1,fc=AMBER),
           Rectangle((0,0),1,1,fc=PINK), plt.Line2D([],[],color=COST,lw=2.5,ls=(0,(5,2)))]
leg = ax.legend(handles, ["Premium subscriptions","Featured trainers","Gym partnerships","Operating costs"],
          loc="upper left", bbox_to_anchor=(-0.062,1.115), ncol=4, frameon=False,
          fontsize=10.5, handlelength=1.5, handleheight=0.9, columnspacing=1.5, handletextpad=0.6)
for t in leg.get_texts(): t.set_color(INK2)
ax.text(-0.055, -0.13, "Kaden Elsasser", transform=ax.transAxes,
        fontsize=10.5, color=INK2, va="top")
ax.text(1.0, -0.13, "Year 1 (2027) pro-forma projection", transform=ax.transAxes,
        ha="right", fontsize=9.5, color=MUTED, va="top")
fig.savefig("chart_breakeven.png", bbox_inches="tight", facecolor=SURFACE, pad_inches=0.32)
plt.close(fig)

# ---------------------------------------------------------------- CHART B
fig, ax = plt.subplots(figsize=(10,5.6), dpi=200, facecolor=SURFACE)
ax.set_facecolor(SURFACE); ax.axis("off")
cols, rows, lit = 20, 5, 2
for i in range(100):
    r, c = divmod(i, cols)
    on = i < lit
    ax.add_patch(plt.Circle((c, rows-1-r), 0.36,
                 color=INDIGO if on else "#DCDFE8", zorder=3 if on else 2))
ax.set_xlim(-0.9, cols-0.1); ax.set_ylim(-3.5, rows+1.5)
ax.set_aspect("equal")
ax.text(-0.85, rows+0.95, "We need 2% of one campus to pay",
        fontsize=18, fontweight="bold", color=INK, va="bottom")
ax.text(-0.85, -1.15, "1,200 paying users  of  54,384 students at the University of Arizona",
        fontsize=12.5, color=INK2, va="center")
ax.text(-0.85, -1.95, "Each dot = 1% of the student body", fontsize=10, color=MUTED, va="center")
ax.annotate("", xy=(0.5,rows-0.55), xytext=(0.95,rows+0.42),
            arrowprops=dict(arrowstyle="-", color=MUTED, lw=1.2))
ax.text(1.1, rows+0.45, "our Year 1 target", fontsize=12, color=INDIGO,
        fontweight="bold", va="center")
ax.text(-0.85, -3.05, "Kaden Elsasser", fontsize=10.5, color=INK2, va="center")
fig.savefig("chart_penetration.png", bbox_inches="tight", facecolor=SURFACE, pad_inches=0.32)
plt.close(fig)

# ---------------------------------------------------------------- CHART C
fig, ax = plt.subplots(figsize=(10,4.4), dpi=200, facecolor=SURFACE)
ax.set_facecolor(SURFACE)
labels = ["Premium subscriptions\n$4.99 / month",
          "Featured trainer listings\n$20 / month",
          "Gym partnerships\n$100 / month per gym"]
vals = [24451, 3000, 2500]; pcts = [81.6, 10.0, 8.3]
cols3 = [INDIGO, AMBER, PINK]
y = np.arange(3)[::-1]
ax.barh(y, vals, height=0.5, color=cols3, zorder=3)
for yi, v, p in zip(y, vals, pcts):
    ax.text(v+700, yi, f"${v:,}", va="center", fontsize=13, fontweight="bold", color=INK)
    ax.text(31000, yi, f"{p}% of Year 1", va="center", fontsize=11, color=MUTED)
ax.set_yticks(y); ax.set_yticklabels(labels, fontsize=11.5, color=INK2, linespacing=1.5)
ax.set_xticks([]); ax.set_xlim(0, 39000); ax.set_ylim(-0.62, 2.62)
for s in ("top","right","bottom"): ax.spines[s].set_visible(False)
ax.spines["left"].set_color(GRID)
ax.tick_params(length=0)
ax.set_title("Three revenue streams  ·  $29,951 in Year 1",
             fontsize=16.5, fontweight="bold", color=INK, pad=26, loc="left", x=-0.213)
ax.text(-0.213, -0.11, "Kaden Elsasser", transform=ax.transAxes,
        fontsize=10.5, color=INK2, va="top")
fig.savefig("chart_revenue_mix.png", bbox_inches="tight", facecolor=SURFACE, pad_inches=0.32)
plt.close(fig)
print("rendered 3 charts")
