# ESP32 LocoNet/RS485 board v1

The board connects an ESP32-WROOM-32D to a LocoNet bus and an RS485 bus. It runs the
loconet-esp32-web-gateway firmware in this repository. Gideon Maina designed it in KiCad 5.1.12
(schematic rev 01, dated 2022-09-10). The PCB is 86 x 68 mm and its silkscreen reads
"RS485-LocoNet R1.0".

Everything below comes from the schematic, BOM, pick-and-place file and Gerber files in
`hardware/docs`, plus measurements made on a board with esptool and espefuse. Where those files
disagree, the [discrepancies](#discrepancies-in-the-design-files) section lists it.

## Main parts

| Ref | Part | Function |
|---|---|---|
| U1 | ESP32-WROOM-32D-N16 | Wi-Fi module, 16 MB flash (confirmed with esptool) |
| U3 | CP2102-GMR | USB to UART bridge for flashing and the serial console |
| J1 | USB-C receptacle | USB data and 5 V power |
| Q2, Q3 | SS8050 NPN | Auto-reset, driven from the CP2102's RTS and DTR |
| J2 | 2-way screw terminal | 5 V power input |
| Q1, D1 | AO3415A P-MOSFET, Schottky diode | Selects USB or J2 as the 5 V source |
| U2 | XC6220B331MR-G | 3.3 V, 1 A linear regulator |
| J3, J5 | SS-6466-NF RJ12 jacks | LocoNet |
| U4 | LM311DR | LocoNet receiver (comparator) |
| Q4 | MMBT3904 NPN | LocoNet transmitter (open collector) |
| U5 | MAX3485CSA+T | 3.3 V half-duplex RS485 transceiver |
| J4 | 2-way screw terminal | RS485 A and B |
| D2, D3, D4 | Red 0603 LEDs | LED1, LED2, LED3 |
| SW2 | DS01C-254-S-08BE | 8-way DIP switch |
| SW1 | B3U-1000P | Reset button |
| J6 | 5-way screw terminal | Unused GPIOs |
| H1, H2 | 3.2 mm holes | Mounting, for M3 screws |

The board has no BOOT button. esptool enters download mode through the auto-reset circuit.

## GPIO map

| ESP32 pin | Module pin | Net | Function |
|---|---|---|---|
| EN | 3 | RESET | Reset. R4 10 kΩ pull-up, C6 1 µF delay, SW1 to ground, Q3 auto-reset |
| GPIO0 | 25 | BOOT | Boot mode strap. R10 10 kΩ pull-up, Q2 auto-reset |
| GPIO1 (TXD0) | 35 | RXD | UART0 TX to CP2102 RXD through R7 1 kΩ |
| GPIO3 (RXD0) | 34 | TXD | UART0 RX from CP2102 TXD through R8 1 kΩ |
| GPIO2 | 24 | SW8 | DIP switch 8, strapping pin |
| GPIO4 | 26 | RXD1 | LocoNet receive (UART1 RX) |
| GPIO5 | 29 | TXD1 | LocoNet transmit (UART1 TX) |
| GPIO12 | 14 | SW6 | DIP switch 6, strapping pin (MTDI) |
| GPIO13 | 16 | SW5 | DIP switch 5 |
| GPIO14 | 13 | SW4 | DIP switch 4 |
| GPIO15 | 23 | SW7 | DIP switch 7, strapping pin (MTDO) |
| GPIO16 | 27 | RXD2 | RS485 receive (UART2 RX), MAX3485 RO |
| GPIO17 | 28 | TXD2 | RS485 transmit (UART2 TX), MAX3485 DI |
| GPIO18 | 30 | RE_DE | RS485 direction, MAX3485 RE and DE. High transmits, low receives |
| GPIO19 | 31 | LED1 | LED D2, active high |
| GPIO21 | 33 | LED2 | LED D3, active high |
| GPIO22 | 36 | LED3 | LED D4, active high |
| GPIO23 | 37 | IO23 | J6 |
| GPIO25 | 10 | SW1 | DIP switch 1 |
| GPIO26 | 11 | SW2 | DIP switch 2 |
| GPIO27 | 12 | SW3 | DIP switch 3 |
| GPIO32 | 8 | IO32 | J6 |
| GPIO33 | 9 | IO33 | J6 |
| GPIO34 | 6 | IO34 | J6, input only |
| GPIO35 | 7 | IO35 | J6, input only |

SENSOR_VP (GPIO36) and SENSOR_VN (GPIO39) are not connected. The module's internal flash uses
GPIO6 to GPIO11, which the board leaves unconnected.

## Power

J2 pin 1 is VIN (the terminal marked 5V) and pin 2 is ground. C7 (10 µF tantalum) decouples it.
J2 has no fuse and no reverse-polarity protection, and VIN reaches the regulator and the LM311
without further regulation, so feed it 5 V only.

Q1 and D1 pick the source for the +5V rail:

- With USB unplugged, R5 (100 kΩ) holds Q1's gate low, Q1 conducts, and VIN feeds +5V.
- With USB plugged in, VBUS turns Q1 off and feeds +5V through D1. J2 then only reaches the rail
  through Q1's body diode, which conducts if J2 sits about 0.6 V or more above the rail.

On USB power the +5V rail sits one Schottky drop below VBUS. U2 makes +3V3 from +5V; R6 ties its
enable to the input. +3V3 supplies the ESP32, the MAX3485, the DIP switch pull-ups and the RS485
bias. +5V supplies the LM311 and the LocoNet receiver references.

The CP2102 takes power from VBUS only (REGIN, with its own internal regulator), so the USB serial
port exists only while USB is connected. R7 and R8 limit the current between UART0 and an
unpowered CP2102 when the board runs from J2.

## USB serial and auto-reset

J1 is a USB-C receptacle. R1 and R3 (5.1 kΩ) pull CC1 and CC2 to ground, so USB-C to USB-C cables
deliver power. D+ and D- go to the CP2102, which connects to UART0.

Q2 and Q3 form the usual two-transistor ESP32 auto-reset circuit. Q2 has its base on RTS (through
R13), its emitter on DTR and its collector on GPIO0. Q3 has its base on DTR (through R19), its
emitter on RTS and its collector on EN.

| CP2102 DTR pin | CP2102 RTS pin | EN | GPIO0 |
|---|---|---|---|
| High | High | Released | Released |
| Low | Low | Released | Released |
| High | Low | Pulled low | Released |
| Low | High | Released | Pulled low |

esptool's default reset sequence uses this to put the ESP32 into download mode and to reset it
after flashing. Serial terminals that hold DTR and RTS in the same state leave the board running.

## DIP switches

Each switch line has a 10 kΩ pull-up to 3.3 V, and each switch connects its line to ground when
ON. A switch reads 1 when OFF and 0 when ON.

| Switch | GPIO | Pull-up | Effect at reset |
|---|---|---|---|
| SW1 | 25 | R9 | None |
| SW2 | 26 | R11 | None |
| SW3 | 27 | R12 | None |
| SW4 | 14 | R14 | None |
| SW5 | 13 | R15 | None |
| SW6 | 12 | R16 | Must be ON, or the flash gets 1.8 V |
| SW7 | 15 | R17 | ON silences the ROM boot messages on UART0 |
| SW8 | 2 | R18 | Must be ON for esptool to enter download mode |

The ESP32 reads its strapping pins at every reset, including power-up, the RESET button and the
reset esptool triggers. Leave SW6 and SW8 ON. Firmware can still read them after boot, but in
normal use they always read 0, which leaves SW1 to SW5 and SW7 as the settable switches.

## Flashing and boot

Before flashing, set SW6 and SW8 ON and connect USB-C. Then run the following, with your own COM
port in place of COM4.

```powershell
idf.py -p COM4 -b 460800 flash monitor
```

Use 460800 baud. The CP2102 on this board corrupts data at 921600.

GPIO0 has the R10 pull-up, so the ESP32 boots from flash unless Q2 pulls it low. Download mode
needs GPIO0 low at reset, which the auto-reset circuit provides.

GPIO2 must be low or floating at reset for download mode. R18 pulls it high, so SW8 must be ON to
ground it. With SW8 OFF, esptool fails with "Wrong boot mode detected (0x2a)". GPIO2 does not
affect a normal boot from flash, so SW8 can stay ON permanently.

GPIO12 (MTDI) selects the flash supply voltage at reset: high gives 1.8 V and low gives 3.3 V,
unless the XPD_SDIO_FORCE eFuse is burned. espefuse shows that eFuse is not burned on this board,
and the WROOM-32D's flash runs at 3.3 V, so GPIO12 must be low at reset. R16 pulls GPIO12 high,
so SW6 must be ON at every power-up and reset. With SW6 OFF, expect the ESP32 to fail to boot or
flash, typically with flash read errors from the ROM. Burning the flash voltage eFuses with
`espefuse.py set_flash_voltage 3.3V` would make GPIO12 a free input. That change is permanent and
has not been done on this board.

GPIO15 (MTDO) has the R17 pull-up, so with SW7 OFF the ROM prints its boot messages on UART0. With
SW7 ON at reset, the ROM stays silent. Either setting boots.

## LocoNet interface

J3 and J5 are wired in parallel, so either jack can take the bus and the other can pass it on.

| RJ12 pin | LocoNet signal | Board connection |
|---|---|---|
| 1 | RailSync | J3 pin 1 to J5 pin 1 only |
| 2 | Ground | Board ground |
| 3 | LocoNet | Data line |
| 4 | LocoNet | Data line, joined to pin 3 |
| 5 | Ground | Board ground |
| 6 | RailSync | J3 pin 6 to J5 pin 6 only |

LocoNet ground is the board ground, which is also USB ground. A PC on the USB port shares ground
with the layout.

### Transmit

TXD1 (GPIO5) drives Q4's base through R34 (4.7 kΩ). Q4's collector sits directly on the data line
and its emitter on ground. When TXD1 is high, Q4 pulls the line to ground (space). The UART idles
high but LocoNet idles at mark with the line released, so the firmware sets `tx_invert = true`.

### Receive

U4 (LM311) compares the line with a fixed reference.

- The inverting input (pin 3) gets 5 V x 22 kΩ / (10 kΩ + 22 kΩ) = 3.44 V from R24 and R32.
- The non-inverting input (pin 2) connects to the line through R23 (47 kΩ), to ground through
  R31 (150 kΩ), and to the output through R25 (220 kΩ), which adds hysteresis.
- The output (pin 7) is open collector with R35 (1 kΩ) pull-up to 5 V. R36 (10 kΩ) and R37
  (20 kΩ) load it, so the output high level is about 4.83 V, and divide it down for RXD1 (GPIO4)
  to 4.83 V x 20 / 30 = 3.22 V.

The comparator switches when pin 2 reaches 3.44 V. Solving the node at pin 2 for the line voltage:

- Rising, output low: 3.44 V x 47 kΩ x (1/47 kΩ + 1/150 kΩ + 1/220 kΩ) = 3.44 V x 1.527 = 5.25 V.
- Falling, output high at about 4.83 V: 5.25 V - 4.83 V x 47 / 220 = 5.25 V - 1.03 V = 4.22 V.

The receiver reports mark once the line rises above about 5.2 V and space once it falls below
about 4.2 V, a band centred near 4.7 V. These thresholds scale with the +5V rail, which on USB
power sits one Schottky drop below VBUS.

Mark gives a high comparator output and a high RXD1, so the firmware sets `rx_invert = false`.
Q4 and the receiver share the line, so the board reads back its own transmissions.

### Bus power and termination

Nothing on the board pulls the LocoNet line up or terminates it. R23 and R31 load the line with
197 kΩ to ground, so with no other device connected the line sits at 0 V and RXD1 reads a
continuous space. The board needs a command station, or another device that supplies the LocoNet
pull-up current (15 mA), on the bus.

### JP1

JP1 is a solder jumper across R36, drawn open, and the BOM lists nothing for it. Bridging it
connects the comparator output to RXD1 with only R37 to ground. With the schematic values that
puts 5 V x 20 / 21 = 4.76 V on GPIO4, above the ESP32's 3.6 V absolute maximum, so leave JP1 open. With the
BOM values for R36 and R37 (see [discrepancies](#discrepancies-in-the-design-files)) bridging it
gives 3.33 V. The schematic does not say what JP1 is for.

## RS485 interface

U5 (MAX3485) runs from 3.3 V. RO drives RXD2 (GPIO16), DI takes TXD2 (GPIO17), and RE and DE are
tied together on RE_DE (GPIO18), so GPIO18 high transmits and low receives. The interface is
intended for Modbus RTU. The firmware does not use it yet.

R20, R21 and R22 (10 kΩ) pull DI, RE_DE and RO up to 3.3 V. Because R21 pulls RE_DE high, the
MAX3485 drives the bus whenever GPIO18 is not driven, for example during reset and boot. DI is
held high at the same time, so it drives the idle state (A above B). Firmware has to drive GPIO18
low to release the bus.

| J4 terminal | Silkscreen | Net | MAX3485 pin |
|---|---|---|---|
| Pin 1 | B | D_N | B (7) |
| Pin 2 | A | D_P | A (6) |

R30 (120 Ω) terminates the bus across A and B. It is soldered in with no jumper, so place the
board at one end of the bus. R33 (10 kΩ) pulls A to 3.3 V and R29 (10 kΩ) pulls B to ground. With
the 120 Ω termination in parallel those bias resistors give 3.3 V x 120 / 20120 = 20 mV across
A and B, well under the ±200 mV receiver threshold, so they do not hold the idle bus in a defined
state.

## LEDs and J6

LED1, LED2 and LED3 (GPIO19, 21, 22) each drive a red LED to ground through 470 Ω, so they light
when the pin is high.

J6 brings out the unused GPIOs. The copper traces in the Gerber files match the silkscreen, which
numbers the terminals in the reverse order to the schematic.

| Terminal (top to bottom, silkscreen) | Silkscreen label | Schematic J6 pin | GPIO | Notes |
|---|---|---|---|---|
| 1 (square pad) | IO33 | 5 | 33 | |
| 2 | IO32 | 4 | 32 | |
| 3 | IO35 | 3 | 35 | Input only, no internal pull-up |
| 4 | IO34 | 2 | 34 | Input only, no internal pull-up |
| 5 | IO23 | 1 | 23 | |

None of the J6 lines has a pull-up, pull-down or protection on the board.

## Windows driver

`hardware/drivers/CP210x_Universal_Windows_Driver` holds the Silicon Labs CP210x VCP universal
driver (version 11.3.0, for Windows 10 1803 and later and Windows 11) and its licence,
`SLAB_License_Agreement_VCP_Windows.txt`. Most current Windows versions install a CP210x driver
automatically. If no COM port appears when you plug the board in, install this one by
right-clicking `silabser.inf` and choosing Install, or point Device Manager's Update driver at
the folder.

## Design files

| File | Use |
|---|---|
| `docs/Schematic/ESP32_LocoNet_RS485_Board_v1.pdf` | One-page schematic |
| `docs/Gerber Files/Gerber Files.zip` | PCB fabrication: copper, mask, paste, silkscreen, outline and drill files for both layers |
| `docs/BOM/Bill of Materials - BOM.xlsx` | Assembly: parts with manufacturer part numbers and suppliers (Digikey, LCSC) |
| `docs/PickAndPlace File/PickAndPlace File - Top Layer.csv` | Assembly: SMD placement for the top side |
| `docs/STEP File/ESP32_LocoNet_RS485_Board_v1.step` | Mechanical: 3D model of the assembled board for enclosure design |
| `docs/Pictures/` | 3D renders of the top and bottom of the board, with dimensions |

Measured from the top-left corner of the component side, with the USB-C connector at the top
left, the mounting holes are at 18.0 mm x 8.9 mm and 68.0 mm x 59.1 mm.

## Discrepancies in the design files

| Part | Schematic | Other files | Effect |
|---|---|---|---|
| R36, R37 | 10 kΩ, 20 kΩ | BOM and pick-and-place: 1 kΩ, 2 kΩ | Same divider ratio, but with 1 kΩ and 2 kΩ the R35 pull-up is heavily loaded and RXD1 only reaches 2.5 V at mark, about the ESP32's minimum input high level (0.75 x 3.3 V = 2.48 V) |
| R30 | 120 Ω | BOM value 120R, but part number RC0402FR-07470RL (470 Ω) | A board built from the part number has 470 Ω termination |
| D1 | B5819W SL | BOM and pick-and-place: MBR130HW | Both are 1 A Schottky diodes |
| J6 | Pin 1 = IO23 | Gerber copper and silkscreen put IO33 on the square pad | Wire by the silkscreen |
| TP1, TP2, TP3 | Not shown | On the PCB, not in the BOM | Test pads for 5V and GND next to J2, and 3V3 next to U2 |

The files do not show which R36 and R37 values a given board carries. Measuring GPIO4 with a
command station connected and the bus idle tells them apart: about 3.2 V means 10 kΩ and 20 kΩ,
about 2.5 V means 1 kΩ and 2 kΩ.
