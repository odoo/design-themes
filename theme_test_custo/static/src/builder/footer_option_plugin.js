import { Plugin } from "@html_editor/plugin";
import { FooterTemplateChoice } from "@website/builder/plugins/options/footer_template_option";
import { _t } from "@web/core/l10n/translation";
import { registry } from "@web/core/registry";

class ThemeTestCustoFooterOptionPlugin extends Plugin {
    static id = "themeTestCustoFooterOption";
    resources = {
        footer_templates_providers: async () => {
            const view = "theme_test_custo.template_footer_custom";
            // The theme assets are loaded on every website: only offer the
            // custom footer on the websites that use this theme.
            const websiteId = this.services.website.currentWebsite.id;
            const viewCount = await this.services.orm.searchCount(
                "ir.ui.view",
                [
                    ["key", "=", view],
                    ["website_id", "=", websiteId],
                ],
                { context: { active_test: false } }
            );
            if (!viewCount) {
                return [];
            }

            return [
                {
                    key: "custom_theme",
                    Component: FooterTemplateChoice,
                    props: {
                        imgSrc: "/theme_test_custo/static/src/img/template_footer_opt.svg",
                        varName: "custom-theme",
                        view,
                        title: _t("Custom Theme"),
                    },
                },
            ];
        },
    };
}

registry
    .category("website-plugins")
    .add(ThemeTestCustoFooterOptionPlugin.id, ThemeTestCustoFooterOptionPlugin);
