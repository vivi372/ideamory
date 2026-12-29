use std::env;
use std::fs;
use std::path::PathBuf;

fn main() {
    // MinGW(gnu) windres가 비ASCII(한글) 경로의 icon.ico를 열지 못하는 문제를 방지하기 위해
    // 영문 OUT_DIR 경로로 아이콘을 복사한 뒤 WindowsAttributes에 전달합니다.
    let out_dir = PathBuf::from(env::var("OUT_DIR").expect("OUT_DIR not set"));
    let src_icon = PathBuf::from("icons/icon.ico");
    let dst_icon = out_dir.join("ideamory-icon.ico");
    if src_icon.exists() {
        let _ = fs::copy(&src_icon, &dst_icon);
    }

    let windows_attrs = if dst_icon.exists() {
        tauri_build::WindowsAttributes::new().window_icon_path(dst_icon)
    } else {
        tauri_build::WindowsAttributes::new()
    };

    tauri_build::try_build(tauri_build::Attributes::new().windows_attributes(windows_attrs))
        .expect("failed to run tauri-build");
}
