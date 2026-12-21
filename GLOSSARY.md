# UTSAVLY marketplace

A **Customer** plans an **Event** and compares offers for each **Service request**.

## Language

**Customer**: The host or team member responsible for a private **Event**.
_Avoid_: Account

**Organizer**: A professional planner who may act for a **Customer** under an explicit invitation. Public ticketed events are separate.
_Avoid_: Owner by default

**Event**: A private celebration or program containing one or more **Ceremonies**.
_Avoid_: Booking

**Ceremony**: One scheduled part of an **Event** with a time, locality and guest count.
_Avoid_: Function, sub-event

**Vendor**: A supplier organization whose authorized members manage its **Listings**.
_Avoid_: Login

**Listing**: A vendor's offer in one service category with a coverage area, pricing unit and inclusions.
_Avoid_: Vendor profile

**Resource**: A reservable hall, crew or other capacity unit that may serve multiple **Listings**.
_Avoid_: Vendor

**Service request**: One need for one **Ceremony** in one category. Two photographers for different duties can be separate needs.
_Avoid_: Category

**Enquiry**: A private conversation about a **Service request** with one **Vendor** for one **Listing**.
_Avoid_: Broadcast

**Quote**: A versioned offer within one **Enquiry**, with defined scope, price and expiry.
_Avoid_: Booking

**Hold**: A temporary exclusive claim on a **Resource** while confirmation is pending.
_Avoid_: Paid booking

**Booking**: An agreed reservation against a specific **Quote** revision and **Resource**.
_Avoid_: Enquiry

**Deposit**: The portion of the agreed price collected to confirm a **Booking**.
_Avoid_: Full payment

**Refund**: A return of collected funds confirmed by the payment provider.
_Avoid_: Cancellation
