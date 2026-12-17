import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import type { QrGeneratorCopy } from "@/features/tools/qr-generator/i18n"
import type {
  ContactChannel,
  QrPayloadState,
  QrPayloadTab,
  WifiEncryption,
} from "@/features/tools/qr-generator/types/qr"

interface QrPayloadFormsProps {
  state: QrPayloadState
  onChange: (next: QrPayloadState) => void
  hint: string
  copy: QrGeneratorCopy
}

export function QrPayloadForms({
  state,
  onChange,
  hint,
  copy,
}: QrPayloadFormsProps) {
  return (
    <div className="space-y-4">
      <Tabs
        value={state.tab}
        onValueChange={(value) =>
          onChange({ ...state, tab: value as QrPayloadTab })
        }
      >
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-2xl border border-border bg-secondary/70 p-1 sm:grid-cols-5">
          <TabsTrigger
            value="url"
            className="min-h-10 rounded-xl text-sm font-medium"
          >
            {copy.tabs.url}
          </TabsTrigger>
          <TabsTrigger
            value="text"
            className="min-h-10 rounded-xl text-sm font-medium"
          >
            {copy.tabs.text}
          </TabsTrigger>
          <TabsTrigger
            value="wifi"
            className="min-h-10 rounded-xl text-sm font-medium"
          >
            {copy.tabs.wifi}
          </TabsTrigger>
          <TabsTrigger
            value="contact"
            className="min-h-10 rounded-xl text-sm font-medium"
          >
            {copy.tabs.contact}
          </TabsTrigger>
          <TabsTrigger
            value="vcard"
            className="col-span-2 min-h-10 rounded-xl text-sm font-medium sm:col-span-1"
          >
            {copy.tabs.vcard}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="url" className="mt-4 space-y-3">
          <div className="space-y-2">
            <Label htmlFor="qr-url-input" className="text-sm font-medium">
              {copy.forms.urlLabel}
            </Label>
            <Input
              id="qr-url-input"
              type="url"
              inputMode="url"
              placeholder={copy.forms.urlPlaceholder}
              value={state.url}
              onChange={(e) => onChange({ ...state, url: e.target.value })}
              className="h-11 rounded-xl bg-background text-base"
            />
          </div>
        </TabsContent>

        <TabsContent value="text" className="mt-4 space-y-3">
          <div className="space-y-2">
            <Label htmlFor="qr-text-input" className="text-sm font-medium">
              {copy.forms.textLabel}
            </Label>
            <Textarea
              id="qr-text-input"
              rows={4}
              placeholder={copy.forms.textPlaceholder}
              value={state.text}
              onChange={(e) => onChange({ ...state, text: e.target.value })}
              className="rounded-xl bg-background text-base"
            />
          </div>
        </TabsContent>

        <TabsContent value="wifi" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="qr-wifi-ssid" className="text-sm font-medium">
                {copy.forms.wifiSsidLabel}
              </Label>
              <Input
                id="qr-wifi-ssid"
                placeholder={copy.forms.wifiSsidPlaceholder}
                value={state.wifi.ssid}
                onChange={(e) =>
                  onChange({
                    ...state,
                    wifi: { ...state.wifi, ssid: e.target.value },
                  })
                }
                className="h-11 rounded-xl bg-background text-base"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="qr-wifi-enc" className="text-sm font-medium">
                {copy.forms.wifiEncryptionLabel}
              </Label>
              <Select
                value={state.wifi.encryption}
                onValueChange={(value) =>
                  onChange({
                    ...state,
                    wifi: {
                      ...state.wifi,
                      encryption: value as WifiEncryption,
                    },
                  })
                }
              >
                <SelectTrigger
                  id="qr-wifi-enc"
                  className="h-11 w-full rounded-xl bg-background text-sm"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  sideOffset={4}
                  className="p-1 [&>[data-position=popper]]:h-auto"
                >
                  <SelectItem value="WPA">
                    {copy.forms.wifiEncryptionWpa}
                  </SelectItem>
                  <SelectItem value="WEP">
                    {copy.forms.wifiEncryptionWep}
                  </SelectItem>
                  <SelectItem value="nopass">
                    {copy.forms.wifiEncryptionOpen}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {state.wifi.encryption !== "nopass" ? (
            <div className="space-y-2">
              <Label htmlFor="qr-wifi-pass" className="text-sm font-medium">
                {copy.forms.wifiPasswordLabel}
              </Label>
              <Input
                id="qr-wifi-pass"
                type="text"
                autoComplete="off"
                placeholder={copy.forms.wifiPasswordPlaceholder}
                value={state.wifi.password}
                onChange={(e) =>
                  onChange({
                    ...state,
                    wifi: { ...state.wifi, password: e.target.value },
                  })
                }
                className="h-11 rounded-xl bg-background text-base"
              />
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-secondary/50 px-4 py-3">
            <Label
              htmlFor="qr-wifi-hidden"
              className="cursor-pointer text-sm font-medium"
            >
              {copy.forms.wifiHiddenLabel}
            </Label>
            <Switch
              id="qr-wifi-hidden"
              checked={state.wifi.hidden}
              onCheckedChange={(checked) =>
                onChange({
                  ...state,
                  wifi: { ...state.wifi, hidden: checked },
                })
              }
            />
          </div>
        </TabsContent>

        <TabsContent value="contact" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="qr-contact-channel"
                className="text-sm font-medium"
              >
                {copy.forms.contactChannelLabel}
              </Label>
              <Select
                value={state.contact.channel}
                onValueChange={(value) =>
                  onChange({
                    ...state,
                    contact: {
                      ...state.contact,
                      channel: value as ContactChannel,
                    },
                  })
                }
              >
                <SelectTrigger
                  id="qr-contact-channel"
                  className="h-11 w-full rounded-xl bg-background text-sm"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  sideOffset={4}
                  className="p-1 [&>[data-position=popper]]:h-auto"
                >
                  <SelectItem value="telegram">
                    {copy.forms.contactChannelTelegram}
                  </SelectItem>
                  <SelectItem value="phone">
                    {copy.forms.contactChannelPhone}
                  </SelectItem>
                  <SelectItem value="whatsapp">
                    {copy.forms.contactChannelWhatsapp}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="qr-contact-val" className="text-sm font-medium">
                {state.contact.channel === "telegram"
                  ? copy.forms.contactUsernameLabel
                  : copy.forms.contactPhoneLabel}
              </Label>
              <Input
                id="qr-contact-val"
                placeholder={
                  state.contact.channel === "telegram"
                    ? copy.forms.contactTelegramPlaceholder
                    : copy.forms.contactPhonePlaceholder
                }
                value={state.contact.value}
                onChange={(e) =>
                  onChange({
                    ...state,
                    contact: { ...state.contact, value: e.target.value },
                  })
                }
                className="h-11 rounded-xl bg-background text-base"
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="vcard" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="qr-vcard-name" className="text-sm font-medium">
                {copy.forms.vcardNameLabel}
              </Label>
              <Input
                id="qr-vcard-name"
                placeholder={copy.forms.vcardNamePlaceholder}
                value={state.vcard.fullName}
                onChange={(e) =>
                  onChange({
                    ...state,
                    vcard: { ...state.vcard, fullName: e.target.value },
                  })
                }
                className="h-11 rounded-xl bg-background text-base"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="qr-vcard-phone" className="text-sm font-medium">
                {copy.forms.vcardPhoneLabel}
              </Label>
              <Input
                id="qr-vcard-phone"
                type="tel"
                inputMode="tel"
                placeholder={copy.forms.vcardPhonePlaceholder}
                value={state.vcard.phone}
                onChange={(e) =>
                  onChange({
                    ...state,
                    vcard: { ...state.vcard, phone: e.target.value },
                  })
                }
                className="h-11 rounded-xl bg-background text-base"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="qr-vcard-org" className="text-sm font-medium">
                {copy.forms.vcardOrgLabel}
              </Label>
              <Input
                id="qr-vcard-org"
                placeholder={copy.forms.vcardOrgPlaceholder}
                value={state.vcard.organization}
                onChange={(e) =>
                  onChange({
                    ...state,
                    vcard: { ...state.vcard, organization: e.target.value },
                  })
                }
                className="h-11 rounded-xl bg-background text-base"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="qr-vcard-title" className="text-sm font-medium">
                {copy.forms.vcardTitleLabel}
              </Label>
              <Input
                id="qr-vcard-title"
                placeholder={copy.forms.vcardTitlePlaceholder}
                value={state.vcard.title}
                onChange={(e) =>
                  onChange({
                    ...state,
                    vcard: { ...state.vcard, title: e.target.value },
                  })
                }
                className="h-11 rounded-xl bg-background text-base"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="qr-vcard-email" className="text-sm font-medium">
                {copy.forms.vcardEmailLabel}
              </Label>
              <Input
                id="qr-vcard-email"
                type="email"
                inputMode="email"
                placeholder={copy.forms.vcardEmailPlaceholder}
                value={state.vcard.email}
                onChange={(e) =>
                  onChange({
                    ...state,
                    vcard: { ...state.vcard, email: e.target.value },
                  })
                }
                className="h-11 rounded-xl bg-background text-base"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="qr-vcard-site" className="text-sm font-medium">
                {copy.forms.vcardSiteLabel}
              </Label>
              <Input
                id="qr-vcard-site"
                type="url"
                inputMode="url"
                placeholder={copy.forms.vcardSitePlaceholder}
                value={state.vcard.website}
                onChange={(e) =>
                  onChange({
                    ...state,
                    vcard: { ...state.vcard, website: e.target.value },
                  })
                }
                className="h-11 rounded-xl bg-background text-base"
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <p className="min-h-[1lh] text-sm text-muted-foreground">{hint}</p>
    </div>
  )
}
