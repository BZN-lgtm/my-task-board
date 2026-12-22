Unicode true
SetCompressor /SOLID lzma
!include MUI2.nsh
!include FileFunc.nsh
Name "My Task Board"
OutFile "My-Task-Board-Setup.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\My Task Board"
!define UK "Software\Microsoft\Windows\CurrentVersion\Uninstall\MyTaskBoard"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_WELCOMEPAGE_TITLE "My Task Board"
!define MUI_WELCOMEPAGE_TEXT "This puts My Task Board on this laptop, with an icon on your Desktop and in the Start menu.$\r$\n$\r$\nIt works without internet and opens by itself when Windows starts. You can turn that off in the app under History."
!define MUI_FINISHPAGE_RUN "$INSTDIR\My Task Board.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Open My Task Board"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
VIProductVersion "1.1.0.0"
VIAddVersionKey "ProductName" "My Task Board"
VIAddVersionKey "FileDescription" "My Task Board Setup"
VIAddVersionKey "FileVersion" "1.1.0"
VIAddVersionKey "LegalCopyright" "Bilal Zubair"
Section
  nsExec::Exec 'taskkill /F /IM "My Task Board.exe"'
  Pop $0
  Sleep 1200
  Delete "$SMSTARTUP\My Task Board.lnk"
  SetOutPath "$INSTDIR"
  File /r "dist/win-unpacked/*"
  CreateShortCut "$DESKTOP\My Task Board.lnk" "$INSTDIR\My Task Board.exe"
  CreateShortCut "$SMPROGRAMS\My Task Board.lnk" "$INSTDIR\My Task Board.exe"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "${UK}" "DisplayName" "My Task Board"
  WriteRegStr HKCU "${UK}" "DisplayIcon" "$INSTDIR\My Task Board.exe"
  WriteRegStr HKCU "${UK}" "DisplayVersion" "1.1.0"
  WriteRegStr HKCU "${UK}" "Publisher" "Bilal Zubair"
  WriteRegStr HKCU "${UK}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UK}" "NoModify" 1
  WriteRegDWORD HKCU "${UK}" "NoRepair" 1
SectionEnd
Section Uninstall
  nsExec::Exec 'taskkill /F /IM "My Task Board.exe"'
  Pop $0
  Sleep 1200
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "My Task Board"
  Delete "$DESKTOP\My Task Board.lnk"
  Delete "$SMPROGRAMS\My Task Board.lnk"
  Delete "$SMSTARTUP\My Task Board.lnk"
  RMDir /r "$LOCALAPPDATA\Programs\My Task Board"
  DeleteRegKey HKCU "${UK}"
SectionEnd
