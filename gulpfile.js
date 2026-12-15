/*
 * gulpfile.js
 *
 * Description: The Gophish gulpfile
 */

var gulp = require('gulp'),
    rename = require('gulp-rename'),
    concat = require('gulp-concat'),
    uglify = require('gulp-uglify-es').default,
    cleanCSS = require('gulp-clean-css'),
    babel = require('gulp-babel'),
    webpack = require('webpack'),
    webpackConfig = require('./webpack.config.js'),

    js_directory = 'static/js/src/',
    css_directory = 'static/css/',
    vendor_directory = js_directory + 'vendor/',
    app_directory = js_directory + 'app/',
    dest_js_directory = 'static/js/dist/',
    dest_css_directory = 'static/css/dist/';

vendorjs = function () {
    return gulp.src([
            vendor_directory + 'jquery.js',
            vendor_directory + 'bootstrap.min.js',
            vendor_directory + 'moment.min.js',
            vendor_directory + 'papaparse.min.js',
            vendor_directory + 'd3.min.js',
            vendor_directory + 'topojson.min.js',
            vendor_directory + 'datamaps.min.js',
            vendor_directory + 'jquery.dataTables.min.js',
            vendor_directory + 'dataTables.bootstrap.js',
            vendor_directory + 'datetime-moment.js',
            vendor_directory + 'jquery.ui.widget.js',
            vendor_directory + 'jquery.fileupload.js',
            vendor_directory + 'jquery.iframe-transport.js',
            vendor_directory + 'sweetalert2.min.js',
            vendor_directory + 'bootstrap-datetime.js',
            vendor_directory + 'select2.min.js',
            vendor_directory + 'core.min.js',
            vendor_directory + 'highcharts.js',
            vendor_directory + 'ua-parser.min.js'
        ])
        .pipe(concat('securemail-vendor.js'))
        .pipe(rename({
            suffix: '.min'
        }))
        .pipe(uglify())
        .pipe(gulp.dest(dest_js_directory));
}

scripts = function () {
    // Securemail app files - non-ES6
    return gulp.src([
            app_directory + 'autocomplete.js',
            app_directory + 'campaign_results.js',
            app_directory + 'campaigns.js',
            app_directory + 'dashboard.js',
            app_directory + 'groups.js',
            app_directory + 'landing_pages.js',
            app_directory + 'sending_profiles.js',
            app_directory + 'settings.js',
            app_directory + 'templates.js',
            app_directory + 'securemail.js'
        ])
        .pipe(rename({
            suffix: '.min'
        }))
        .pipe(uglify().on('error', function (e) {
            console.log(e);
        }))
        .pipe(gulp.dest(dest_js_directory + 'app/'));
}

webpackBundle = function (done) {
    // Bundle ES-module entries (passwords, users, webhooks) with webpack
    webpack(webpackConfig, function (err, stats) {
        if (err) {
            return done(err);
        }
        if (stats.hasErrors()) {
            return done(new Error(stats.toString({ colors: true })));
        }
        console.log(stats.toString({ colors: true, modules: false, children: false }));
        done();
    });
}

styles = function () {
    return gulp.src([
            css_directory + 'bootstrap.min.css',
            css_directory + 'main.css',
            css_directory + 'dashboard.css',
            css_directory + 'flat-ui.css',
            css_directory + 'dataTables.bootstrap.css',
            css_directory + 'font-awesome.min.css',
            css_directory + 'chartist.min.css',
            css_directory + 'bootstrap-datetime.css',
            css_directory + 'checkbox.css',
            css_directory + 'sweetalert2.min.css',
            css_directory + 'select2.min.css',
            css_directory + 'select2-bootstrap.min.css',
        ])
        .pipe(cleanCSS({
            compatibilty: 'ie9'
        }))
        .pipe(concat('securemail.css'))
        .pipe(gulp.dest(dest_css_directory));
}

exports.vendorjs = vendorjs
exports.scripts = scripts
exports.webpack = webpackBundle
exports.styles = styles
exports.build = gulp.series(gulp.parallel(vendorjs, scripts, styles), webpackBundle)
exports.default = exports.build
