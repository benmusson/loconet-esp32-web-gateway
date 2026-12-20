#pragma once

/*
 * Onboard status LEDs (active high).
 *
 *   LED1  firmware   100 ms heartbeat every 2 s; fast blink after a startup error
 *   LED2  Wi-Fi      solid = connected, 2 Hz blink = connecting,
 *                    double blink = setup access point active
 *   LED3  LocoNet    solid = bus active + track power on, 1 Hz blink = track power off,
 *                    4 Hz blink = emergency stop,
 *                    off = no traffic for 30 s; each packet flickers it briefly
 */

void status_led_start(void);

/* Call for every LocoNet packet seen on the bus. Safe from any task. */
void status_led_loconet_activity(void);

/* Switch LED1 to the fast-blink fault pattern. */
void status_led_set_fault(void);
