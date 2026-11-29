import "#elements/messages/MessageContainer";
import { MessageLevel } from "#common/messages";

import type { MessageContainer } from "#elements/messages/MessageContainer";

import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from "vitest";

import { LitElement } from "lit";

class TestInterface extends LitElement {}

customElements.define("ak-test-message-interface", TestInterface);

describe("ak-message-container popover source", () => {
    let root: TestInterface;
    let container: MessageContainer;
    let showPopover: MockInstance<MessageContainer["showPopover"]>;

    beforeEach(() => {
        root = document.createElement("ak-test-message-interface") as TestInterface;
        root.id = "interface-root";
        document.body.append(root);

        container = document.createElement("ak-message-container");
        showPopover = vi.spyOn(container, "showPopover");
        document.body.append(container);
    });

    afterEach(() => {
        container.remove();
        root.remove();
        vi.restoreAllMocks();
    });

    async function show() {
        container.addMessage({ level: MessageLevel.info, message: "Hello" });
        await container.updateComplete;
    }

    it("does not pass a source when no dialog is open", async () => {
        await show();

        expect(showPopover).toHaveBeenCalledOnce();
        expect(showPopover.mock.calls[0]).toEqual([]);
        expect(container.matches(":popover-open")).toBe(true);
    });

    it("passes the topmost open dialog as the source", async () => {
        const dialog = document.createElement("dialog");
        root.renderRoot.append(dialog);
        dialog.showModal();

        await show();

        expect(showPopover).toHaveBeenCalledExactlyOnceWith({ source: dialog });
        expect(container.matches(":popover-open")).toBe(true);

        dialog.close();
    });
});
