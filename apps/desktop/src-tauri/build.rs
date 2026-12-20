// Original build-time placeholder art. No binary or game artwork is stored in the repository.
fn main() {
    let side: u32 = 32;
    let bitmap_len = 40 + side * side * 4 + side * 4;
    let mut icon = vec![0, 0, 1, 0, 1, 0, 32, 32, 0, 0, 1, 0, 32, 0];
    icon.extend(bitmap_len.to_le_bytes());
    icon.extend(22_u32.to_le_bytes());
    icon.extend(40_u32.to_le_bytes());
    icon.extend(side.to_le_bytes());
    icon.extend((side * 2).to_le_bytes());
    icon.extend(1_u16.to_le_bytes());
    icon.extend(32_u16.to_le_bytes());
    icon.extend([0_u8; 24]);
    for y in 0..side {
        for x in 0..side {
            let bar = (7..25).contains(&x)
                && ((8..11).contains(&y) || (15..18).contains(&y) || (22..25).contains(&y));
            icon.extend(if bar {
                [245, 231, 148, 255]
            } else {
                [22, 14, 8, 255]
            });
        }
    }
    icon.extend(vec![0; (side * 4) as usize]);
    std::fs::create_dir_all("icons").expect("create generated icon folder");
    std::fs::write("icons/icon.ico", icon).expect("write original placeholder icon");
    tauri_build::build();
}
