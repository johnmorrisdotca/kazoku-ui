import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Button, Dialog, Input, Menu, MenuItem, MenuLine, Select, Switch, Tab, TabList, TabPanel, Tabs, ToggleGroup, ToggleItem, Tooltip } from "../dist/react/index.js";

const Part = ({ name, children }) => <section className="part" data-testid={name.toLowerCase()}><h2>{name}</h2><div>{children}</div></section>;
const Star = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z" /></svg>;
const WOODS = [{ value: "oak", label: "Oak" }, { value: "walnut", label: "Walnut" }, { value: "maple", label: "Maple" }, { value: "ebony", label: "Ebony", disabled: true }];

function Parts() {
  const [size, setSize] = useState("medium");
  const [days, setDays] = useState(["mon"]);
  const [wood, setWood] = useState("oak");
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(true);
  const [said, setSaid] = useState("");
  return (
    <>
      <Part name="Buttons">
        <Button variant="primary">Save</Button><Button>Cancel</Button><Button variant="ghost">Skip</Button><Button variant="danger">Delete</Button>
        <Button asChild variant="link"><a href="#parts">Back to the top</a></Button><Button aria-label="Favourite"><Star /></Button><Button size="sm">Small</Button><Button busy>Saving</Button><Button disabled>Off</Button>
      </Part>
      <Part name="Choices">
        <ToggleGroup type="single" label="Size" value={size} onValueChange={setSize}><ToggleItem value="small">Small</ToggleItem><ToggleItem value="medium">Medium</ToggleItem><ToggleItem value="large">Large</ToggleItem></ToggleGroup>
        <ToggleGroup type="multiple" label="Days" value={days} onValueChange={setDays}><ToggleItem value="mon">Mon</ToggleItem><ToggleItem value="tue">Tue</ToggleItem><ToggleItem value="wed">Wed</ToggleItem></ToggleGroup>
      </Part>
      <Part name="Tabs">
        <Tabs defaultValue="play" style={{ flex: 1, minWidth: 0 }}>
          <TabList label="Views"><Tab value="play">Play</Tab><Tab value="how">How to play</Tab><Tab value="use">Use it</Tab></TabList>
          <TabPanel value="play">The board goes here.</TabPanel><TabPanel value="how">The rules go here.</TabPanel><TabPanel value="use">The code goes here.</TabPanel>
        </Tabs>
      </Part>
      <Part name="Menu">
        <Menu trigger="File"><MenuItem onSelect={() => setSaid("Copied")}>Make a copy</MenuItem><MenuItem onSelect={() => setSaid("Renamed")}>Rename</MenuItem><MenuLine /><MenuItem danger onSelect={() => setSaid("Deleted")}>Delete</MenuItem></Menu>
        <span role="status">{said}</span>
      </Part>
      <Part name="Fields"><Input aria-label="Name" placeholder="Your name" /><Select label="Wood" value={wood} onValueChange={setWood} options={WOODS} /><Switch checked={sound} onCheckedChange={setSound}>Sound</Switch></Part>
      <Part name="Dialog">
        <Button onClick={() => setOpen(true)}>Delete the game…</Button>
        <Dialog open={open} onOpenChange={setOpen} title="Delete this game?" description="It cannot be brought back." actions={<><Button onClick={() => setOpen(false)}>Keep it</Button><Button variant="primary" onClick={() => setOpen(false)}>Delete</Button></>} />
      </Part>
      <Part name="Tip"><Tooltip content="Adds it to your favourites"><Button aria-label="Favourite"><Star /></Button></Tooltip></Part>
    </>
  );
}
createRoot(document.getElementById("parts")).render(<Parts />);
