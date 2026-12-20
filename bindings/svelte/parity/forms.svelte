<script lang="ts">
  import Checkbox from "../src/checkbox.svelte";
  import Input from "../src/input.svelte";
  import Select from "../src/select.svelte";
  import SelectContent from "../src/select-content.svelte";
  import SelectItem from "../src/select-item.svelte";
  import SelectTrigger from "../src/select-trigger.svelte";
  import Switch from "../src/switch.svelte";

  let { caseName }: { caseName: string } = $props();

  const inputMatch = $derived(/^input-(rest|hover|focus)$/.exec(caseName));
  const switchMatch = $derived(/^switch-(on|off)-(rest|hover)$/.exec(caseName));
  const selectMatch = $derived(/^select-(base|inline)-(rest|hover|focus|invalid|disabled)$/.exec(caseName));
  const checkboxMatch = $derived(/^checkbox-(checked|unchecked)-(rest|hover|focus|disabled)$/.exec(caseName));

  const switchOn = $derived(switchMatch?.[1] === "on");
  const appearance = $derived((selectMatch?.[1] ?? "base") as "base" | "inline");
  const selectInvalid = $derived(selectMatch?.[2] === "invalid");
  const selectDisabled = $derived(selectMatch?.[2] === "disabled");
  const checkboxChecked = $derived(checkboxMatch?.[1] === "checked");
  const checkboxDisabled = $derived(checkboxMatch?.[2] === "disabled");
  const selectItems = [
    { value: "northwind", label: "Northwind" },
    { value: "matched", label: "Matched" },
  ];
</script>

{#if inputMatch}
  <Input value="Northwind Freight" style="width:280px" />
{:else if switchMatch}
  <Switch defaultChecked={switchOn} aria-label="Match exact amounts" />
{:else if selectMatch}
  <Select defaultValue="northwind" disabled={selectDisabled} items={selectItems}>
    <SelectTrigger {appearance} invalid={selectInvalid} aria-label="Vendor" />
    <SelectContent>
      <SelectItem value="northwind">Northwind</SelectItem>
      <SelectItem value="matched">Matched</SelectItem>
    </SelectContent>
  </Select>
{:else if checkboxMatch}
  <Checkbox defaultChecked={checkboxChecked} disabled={checkboxDisabled}>Match exact amounts</Checkbox>
{/if}
