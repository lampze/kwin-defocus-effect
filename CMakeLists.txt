cmake_minimum_required(VERSION 3.20)
project(defocus)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

set(KF6_MIN_VERSION "6.0.0")

find_package(ECM ${KF6_MIN_VERSION} REQUIRED NO_MODULE)
set(CMAKE_MODULE_PATH ${ECM_MODULE_PATH})
set(CMAKE_EXPORT_COMPILE_COMMANDS TRUE)

include(FeatureSummary)
include(KDEInstallDirs)
include(KDECMakeSettings)
include(KDECompilerSettings NO_POLICY_SCOPE)

find_package(Qt6 CONFIG REQUIRED COMPONENTS
        Core
        Widgets
)

find_package(KWin REQUIRED COMPONENTS
        kwin
)

find_package(KF6 REQUIRED COMPONENTS
	GlobalAccel
	I18n
)

set(KSEM_EXE "${CMAKE_CURRENT_SOURCE_DIR}/strip-effect-metadata.py")


function (kwin_strip_builtin_effect_metadata target metadata)
    set(stripped_metadata "${CMAKE_CURRENT_BINARY_DIR}/${metadata}.stripped")

    set(command ${KSEM_EXE} --source=${metadata} --output=${stripped_metadata})
    add_custom_command(
        OUTPUT ${stripped_metadata}
        COMMAND ${command}
        WORKING_DIRECTORY ${CMAKE_CURRENT_SOURCE_DIR}
        DEPENDS ${metadata}
        COMMENT "Stripping ${metadata}..."
    )
    set_property(TARGET ${target} APPEND PROPERTY AUTOGEN_TARGET_DEPENDS ${stripped_metadata})
endfunction()



#kcoreaddons_add_plugin(defocus INSTALL_NAMESPACE "kwin/plugins")
kcoreaddons_add_plugin(defocus SOURCES 
	invert.cpp
	invert.qrc
        main.cpp
	INSTALL_NAMESPACE "kwin/effects/plugins")
target_compile_definitions(defocus PRIVATE -DTRANSLATION_DOMAIN=\"kwin\")
kwin_strip_builtin_effect_metadata(defocus metadata.json)
#target_sources(defocus PRIVATE
#	invert.cpp
#	invert.qrc
#        main.cpp
#)

#target_compile_definitions(${name} PRIVATE -DTRANSLATION_DOMAIN=\"kwin\")
#kwin_strip_builtin_effect_metadata(${name} metadata.json)
#install(FILES metadata.json DESTINATION ${KDE_INSTALL_DATADIR}/kwin-wayland/builtin-effects/ RENAME ${name}.json)

target_link_libraries(defocus PRIVATE
        KWin::kwin

	KF6::GlobalAccel
	KF6::I18n
)

feature_summary(WHAT ALL FATAL_ON_MISSING_REQUIRED_PACKAGES)


#set(invert_SOURCES
#    invert.cpp
#    invert.qrc
#    main.cpp
#)

#kwin_add_builtin_effect(invert ${invert_SOURCES})
#target_link_libraries(invert PRIVATE
#    kwin
#
#    KF6::GlobalAccel
#    KF6::I18n
#)
