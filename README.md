<img src="custom_components/ir_manager/brand/icon.png" width="72" alt="IR Manager">

# IR Manager

[![Validate](https://github.com/timbarones/ha-ir-manager/actions/workflows/validate.yml/badge.svg)](https://github.com/timbarones/ha-ir-manager/actions/workflows/validate.yml)
[Latest release](https://github.com/timbarones/ha-ir-manager/releases/latest) · [Nederlandse handleiding](docs/nl.md) · [Changelog](CHANGELOG.md) · [MIT](LICENSE)

Turn a physical infrared remote into Home Assistant controls. Learn a button once and use it in a dashboard or automation. Pair separate On and Off commands to create a switch. Each appliance appears as one device with its own buttons and switches.

The admin panel follows your Home Assistant language. It supports Dutch and English, with English as the fallback. Device and button names stay exactly as you entered them.

<p>
  <img src="docs/control-en.png" width="320" alt="Device controls">
  <img src="docs/manage-en.png" width="320" alt="Manage buttons and switches">
</p>

Mobile browser previews with sample data. The panel runs inside Home Assistant.

## Install

1. Set up the official [Broadlink integration](https://www.home-assistant.io/integrations/broadlink/). Check that your IR transmitter has an enabled, available `remote` entity. IR Manager has been used with an RM4 Mini.
2. [Open in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=timbarones&repository=ha-ir-manager&category=integration). Alternatively, add `https://github.com/timbarones/ha-ir-manager` under **HACS → Custom repositories** as an **Integration**. Download IR Manager.
3. Restart Home Assistant. Under **Settings → Devices & services → Add integration**, select **IR Manager** and confirm.
4. Refresh the browser. Open **IR Manager** in the sidebar with an administrator account.

For manual installation, extract the release ZIP and copy only `custom_components/ir_manager` into `/config/custom_components/`. Verify that `/config/custom_components/ir_manager/manifest.json` exists, then continue with step 3.

## Learn your first button

1. Select **+**, name the appliance and choose its BroadLink transmitter.
2. Open **Manage → Learn**, enter a name such as **Volume −** and select **Learn**.
3. On the RM4 Mini, wait for the LED to turn solid white. Aim the original remote at the transmitter and press the button once within 30 seconds.
4. Choose **Done** and tap the button. Confirm the appliance responds. Use **Manage → ⋯ → Relearn** to replace a code.

## Make a dashboard switch

Learn separate On and Off commands on the same appliance. Under **Manage → Switches → New**, check both mappings and select **Create switch**. Add the resulting switch entity to a tile and set its tap action to **Toggle**. A single power toggle code cannot provide two independent commands.

The switch starts with an unknown state. Send On or Off once. Home Assistant restores the last switch state after a restart. The panel’s **Last sent** indicator starts fresh on restart. Use **Manage → Refresh** after sending from another screen. Neither indicator confirms physical state. The original remote and missed IR signals can leave the display out of sync.

## Updates and troubleshooting

- Back up Home Assistant before updating. For 1.0 or 1.1, update in HACS and restart without removing the integration. Check the version in **Manage**.
- The green dot indicates the BroadLink entity is active. If the device is missing, check its remote entity and the Broadlink logs. Keep its entity ID unchanged.
- IR Manager stores names and references in Home Assistant. Broadlink stores the codes. Existing external codes are not imported. Removing a switch preserves its buttons. Removing buttons does not erase raw Broadlink codes.
- Remove any dependent switch before deleting a button. To uninstall, remove the integration first, then its files via HACS and restart.
- [Report an issue](https://github.com/timbarones/ha-ir-manager/issues) with your Home Assistant version, IR Manager version, transmitter model and reproduction steps. Remove sensitive data from logs.
