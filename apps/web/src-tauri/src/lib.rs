use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::menu::{CheckMenuItem, Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, Runtime, WindowEvent};
use tauri_plugin_autostart::ManagerExt as AutostartExt;
use tauri_plugin_deep_link::DeepLinkExt;

const TRAY_MENU_SHOW_ID: &str = "tray_show";
const TRAY_MENU_PIN_ID: &str = "tray_always_on_top";
const TRAY_MENU_AUTOSTART_ID: &str = "tray_autostart";
const TRAY_MENU_QUIT_ID: &str = "tray_quit";

#[derive(Debug, Default, Serialize, Deserialize)]
struct DesktopPrefs {
    always_on_top: bool,
}

struct DesktopState<R: Runtime> {
    always_on_top_item: Mutex<Option<CheckMenuItem<R>>>,
    autostart_item: Mutex<Option<CheckMenuItem<R>>>,
    always_on_top: Mutex<bool>,
    pending_deep_links: Mutex<Vec<String>>,
}

fn prefs_file_path<R: Runtime>(app: &AppHandle<R>) -> Option<PathBuf> {
    app.path()
        .app_data_dir()
        .ok()
        .map(|dir| dir.join("desktop-prefs.json"))
}

fn load_prefs<R: Runtime>(app: &AppHandle<R>) -> DesktopPrefs {
    let Some(path) = prefs_file_path(app) else {
        return DesktopPrefs::default();
    };
    fs::read_to_string(path)
        .ok()
        .and_then(|raw| serde_json::from_str::<DesktopPrefs>(&raw).ok())
        .unwrap_or_default()
}

fn save_prefs<R: Runtime>(app: &AppHandle<R>, prefs: &DesktopPrefs) {
    let Some(path) = prefs_file_path(app) else {
        return;
    };
    if let Some(parent) = path.parent() {
        let _ = fs::create_dir_all(parent);
    }
    if let Ok(serialized) = serde_json::to_string_pretty(prefs) {
        let _ = fs::write(path, serialized);
    }
}

fn reveal_main_window<R: Runtime>(app: &AppHandle<R>) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
        let _ = app.emit("ideamory://focus-omnibar", ());
    }
}

fn apply_always_on_top<R: Runtime>(app: &AppHandle<R>, enabled: bool) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.set_always_on_top(enabled);
    }
    let state = app.state::<DesktopState<R>>();
    if let Ok(mut guard) = state.always_on_top.lock() {
        *guard = enabled;
    }
    if let Ok(guard) = state.always_on_top_item.lock() {
        if let Some(item) = guard.as_ref() {
            let _ = item.set_checked(enabled);
        }
    }
    save_prefs(app, &DesktopPrefs { always_on_top: enabled });
    let _ = app.emit("ideamory://always-on-top-changed", enabled);
}

#[tauri::command]
fn get_always_on_top_state<R: Runtime>(app: AppHandle<R>) -> bool {
    let state = app.state::<DesktopState<R>>();
    state
        .always_on_top
        .lock()
        .map(|guard| *guard)
        .unwrap_or(false)
}

#[tauri::command]
fn set_always_on_top_state<R: Runtime>(app: AppHandle<R>, enabled: bool) {
    apply_always_on_top(&app, enabled);
}

#[tauri::command]
fn sync_autostart_tray<R: Runtime>(app: AppHandle<R>, enabled: bool) {
    let state = app.state::<DesktopState<R>>();
    if let Ok(guard) = state.autostart_item.lock() {
        if let Some(item) = guard.as_ref() {
            let _ = item.set_checked(enabled);
        }
    };
}

#[tauri::command]
fn consume_pending_deep_links<R: Runtime>(app: AppHandle<R>) -> Vec<String> {
    let state = app.state::<DesktopState<R>>();
    let Ok(mut guard) = state.pending_deep_links.lock() else {
        return Vec::new();
    };
    let urls = guard.clone();
    guard.clear();
    urls
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let initial_deep_links: Vec<String> = std::env::args()
        .skip(1)
        .filter(|arg| arg.starts_with("ideamory://"))
        .collect();

    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, argv, _cwd| {
            let deep_links: Vec<String> = argv
                .into_iter()
                .filter(|arg| arg.starts_with("ideamory://"))
                .collect();
            if !deep_links.is_empty() {
                let state = app.state::<DesktopState<tauri::Wry>>();
                if let Ok(mut guard) = state.pending_deep_links.lock() {
                    guard.extend(deep_links.clone());
                }
                for url in deep_links {
                    let _ = app.emit("ideamory://deep-link-received", url);
                }
            }
            reveal_main_window(app);
        }))
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_deep_link::init())
        .manage(DesktopState::<tauri::Wry> {
            always_on_top_item: Mutex::new(None),
            autostart_item: Mutex::new(None),
            always_on_top: Mutex::new(false),
            pending_deep_links: Mutex::new(initial_deep_links),
        })
        .invoke_handler(tauri::generate_handler![
            get_always_on_top_state,
            set_always_on_top_state,
            sync_autostart_tray,
            consume_pending_deep_links
        ])
        .setup(|app| {
            let handle = app.handle();
            #[cfg(any(target_os = "windows", target_os = "linux"))]
            {
                let _ = handle.deep_link().register_all();
            }
            let prefs = load_prefs(handle);
            let autostart_enabled = handle.autolaunch().is_enabled().unwrap_or(false);

            let show_item = MenuItem::with_id(handle, TRAY_MENU_SHOW_ID, "열기", true, None::<&str>)?;
            let pin_item = CheckMenuItem::with_id(
                handle,
                TRAY_MENU_PIN_ID,
                "항상 위에 고정",
                true,
                prefs.always_on_top,
                None::<&str>,
            )?;
            let autostart_item = CheckMenuItem::with_id(
                handle,
                TRAY_MENU_AUTOSTART_ID,
                "OS 시작 시 자동 실행",
                true,
                autostart_enabled,
                None::<&str>,
            )?;
            let quit_item =
                MenuItem::with_id(handle, TRAY_MENU_QUIT_ID, "종료", true, None::<&str>)?;

            let tray_menu = Menu::with_items(
                handle,
                &[&show_item, &pin_item, &autostart_item, &quit_item],
            )?;

            {
                let state = handle.state::<DesktopState<tauri::Wry>>();
                if let Ok(mut guard) = state.always_on_top_item.lock() {
                    *guard = Some(pin_item.clone());
                }
                if let Ok(mut guard) = state.autostart_item.lock() {
                    *guard = Some(autostart_item.clone());
                }
                if let Ok(mut guard) = state.always_on_top.lock() {
                    *guard = prefs.always_on_top;
                };
            }

            if prefs.always_on_top {
                if let Some(window) = handle.get_webview_window("main") {
                    let _ = window.set_always_on_top(true);
                }
            }

            let mut tray_builder = TrayIconBuilder::with_id("ideamory-tray")
                .menu(&tray_menu)
                .tooltip("Ideamory")
                .show_menu_on_left_click(false)
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        reveal_main_window(tray.app_handle());
                    }
                })
                .on_menu_event(|app_handle, event| match event.id().as_ref() {
                    TRAY_MENU_SHOW_ID => {
                        reveal_main_window(app_handle);
                    }
                    TRAY_MENU_PIN_ID => {
                        let state = app_handle.state::<DesktopState<tauri::Wry>>();
                        let current = state
                            .always_on_top
                            .lock()
                            .map(|guard| *guard)
                            .unwrap_or(false);
                        apply_always_on_top(app_handle, !current);
                    }
                    TRAY_MENU_AUTOSTART_ID => {
                        let manager = app_handle.autolaunch();
                        let current = manager.is_enabled().unwrap_or(false);
                        let next = !current;
                        let result = if next {
                            manager.enable()
                        } else {
                            manager.disable()
                        };
                        if result.is_ok() {
                            let state = app_handle.state::<DesktopState<tauri::Wry>>();
                            if let Ok(guard) = state.autostart_item.lock() {
                                if let Some(item) = guard.as_ref() {
                                    let _ = item.set_checked(next);
                                }
                            }
                            let _ = app_handle.emit("ideamory://autostart-changed", next);
                        }
                    }
                    TRAY_MENU_QUIT_ID => {
                        app_handle.exit(0);
                    }
                    _ => {}
                });

            if let Some(icon) = app.default_window_icon() {
                tray_builder = tray_builder.icon(icon.clone());
            }
            tray_builder.build(app)?;

            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
