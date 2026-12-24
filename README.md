# Themes for CC

Unofficial themes and custom CSS for the Claude Code panel in VS Code. Not affiliated with Anthropic.

Run **Themes for CC: Select Theme** from the Command Palette, then reload the window.

| VS Code theme | Scenes |
| --- | --- |
| Dark | Snowfall, Autumn (falling leaves), Monsoon (rain), Dusk (city skyline), Starlight, Lanterns, Fireflies, Aurora, Arcade, Halloween, Diwali |
| Light | Dawn (city skyline), Blossom (falling petals), Clouds, Beach |

Scenes are pixel art drawn behind the chat. Scenes hold still when your system asks for reduced motion.

For your own styling, set `themesforcc.customCss`:

```css
html { --vscode-sideBar-background: #101418 !important; }
```

## How it works

Claude Code has no theming API, so this extension adds a marked block to the end of the stylesheets in Claude Code's install folder. It adds the block again after Claude Code updates. A Claude Code update can also change its styles and break a theme.

Themes don't apply while VS Code uses a high contrast theme.

## Removing it

Choose the **None** theme and clear `themesforcc.customCss`, or uninstall this extension and restart VS Code. Disabling the extension leaves the current styling in place.
