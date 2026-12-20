import { Plugin } from "@html_editor/plugin";
import { HeaderTemplateChoice } from "@website/builder/plugins/options/header/header_template_option";
import { onWillStart } from "@odoo/owl";
import { _t } from "@web/core/l10n/translation";
import { registry } from "@web/core/registry";

const view = "theme_test_custo.template_header_custom";

class ThemeTestCustoHeaderOptionPlugin extends Plugin {
    static id = "themeTestCustoHeaderOption";
    static shared = ["isCustomHeaderAvailable"];
    resources = {
        header_templates_providers: [
            () => [
                {
                    key: "custom_theme",
                    Component: CustomThemeHeaderTemplateChoice,
                    props: {
                        id: "header_custom_theme_opt",
                        imgSrc: "/theme_test_custo/static/src/img/template_header_opt.svg",
                        menuShadowClass: "shadow-sm",
                        title: _t("Custom Theme"),
                        varName: "custom-theme",
                        views: [view],
                    },
                },
            ],
        ],
    };

    isCustomHeaderAvailable() {
        // The theme assets are loaded on every website: only offer the custom
        // header on the websites that use this theme.
        this.isCustomHeaderAvailablePromise ||= this.services.orm
            .searchCount(
                "ir.ui.view",
                [
                    ["key", "=", view],
                    ["website_id", "=", this.services.website.currentWebsite.id],
                ],
                { context: { active_test: false } }
            )
            .then(Boolean)
            .catch((error) => {
                // Do not keep a failed check: retry it on the next render.
                this.isCustomHeaderAvailablePromise = null;
                throw error;
            });
        return this.isCustomHeaderAvailablePromise;
    }
}

class CustomThemeHeaderTemplateChoice extends HeaderTemplateChoice {
    static template = "theme_test_custo.CustomThemeHeaderTemplateChoice";
    static dependencies = ["themeTestCustoHeaderOption"];

    setup() {
        super.setup();
        onWillStart(async () => {
            this.isAvailable =
                await this.dependencies.themeTestCustoHeaderOption.isCustomHeaderAvailable();
        });
    }
}

registry
    .category("website-plugins")
    .add(ThemeTestCustoHeaderOptionPlugin.id, ThemeTestCustoHeaderOptionPlugin);
