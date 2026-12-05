"""Fixed allowlist: this display can only request OFF for these fourteen lamps."""
LAMPS = (
    'hm-rpc.1.001618A99C5D66.6.STATE',
    'hm-rpc.1.001618A99C5D66.2.STATE',
    'hm-rpc.1.001618A99C5D66.26.STATE',
    'hm-rpc.1.001618A99C5D66.14.STATE',
    'shelly.0.SHSW-1#244CAB43A85F#1.Relay0.Switch',
    'hm-rpc.1.001618A99C5D66.18.STATE',
    'hm-rpc.1.001618A99C5D66.22.STATE',
    'hm-rpc.1.001618A99C5D43.6.STATE',   # Bathroom
    'hm-rpc.1.001618A99C5D43.2.STATE',   # Office (backend key: guestRoom)
    'hm-rpc.1.001618A99C5D43.10.STATE',  # Hallway 1
    'hm-rpc.1.001618A99C5D43.14.STATE',  # Hallway 2
    'hm-rpc.1.001618A99C5BEF.22.STATE',  # Hallway upstairs
    'hm-rpc.1.001618A99C5BEF.30.STATE',  # Hallway attic
    'hm-rpc.1.001618A99C5BEF.10.STATE',  # Bathroom upstairs
)
