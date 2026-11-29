import "#elements/ak-drawer/ak-drawer";
import { AkDrawer } from "#elements/ak-drawer/ak-drawer";

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

const viewports = [
    { name: "phone", width: 390, height: 844 },
    { name: "desktop", width: 1280, height: 800 },
];

let drawer: AkDrawer;
let pageStyle: HTMLStyleElement;

function part(name: string): HTMLElement {
    return drawer.shadowRoot!.querySelector<HTMLElement>(`.ak-v2-c-drawer__${name}`)!;
}

function tallBlock(slot?: string): HTMLDivElement {
    const block = document.createElement("div");
    block.style.cssText = "height: 3000px; width: 300px";

    if (slot) {
        block.slot = slot;
    }

    return block;
}

beforeEach(async () => {
    // Like PatternFly's base styles on the flow page.
    pageStyle = document.createElement("style");
    pageStyle.textContent = "html, body { height: 100%; margin: 0; }";
    document.head.append(pageStyle);

    drawer = document.createElement("ak-drawer");
    drawer.append(tallBlock(), tallBlock("panel"));
    document.body.append(drawer);

    await drawer.updateComplete;
});

afterEach(() => {
    drawer.remove();
    pageStyle.remove();
    window.scrollTo(0, 0);
});

describe.each(viewports)("ak-drawer overlay mode on a $name viewport", ({ width, height }) => {
    beforeEach(async () => {
        await page.viewport(width, height);
    });

    it("lets the document scroll instead of the content", async () => {
        const { scrollingElement } = document;

        expect(scrollingElement!.scrollHeight).toBeGreaterThan(scrollingElement!.clientHeight);

        for (const name of ["main", "content"]) {
            expect(getComputedStyle(part(name)).overflowY).toBe("visible");
        }

        window.scrollTo(0, 500);

        expect(window.scrollY).toBe(500);
    });

    it("keeps the expanded panel on the viewport and scrolls it on its own", async () => {
        window.scrollTo(0, 500);

        drawer.expanded = true;
        await drawer.updateComplete;

        const panel = part("panel");
        const rect = panel.getBoundingClientRect();

        expect(getComputedStyle(panel).position).toBe("fixed");
        expect(rect.top).toBe(0);
        expect(rect.height).toBe(window.innerHeight);
        expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight);
    });
});

it("keeps the content as its own scroll pane in inline mode", async () => {
    drawer.inline = true;
    await drawer.updateComplete;

    expect(getComputedStyle(part("content")).overflowY).toBe("auto");
    expect(document.scrollingElement!.scrollHeight).toBe(document.scrollingElement!.clientHeight);
});
