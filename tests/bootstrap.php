<?php

declare(strict_types=1);

use App\Platform\Modules\Runtime\ModuleRuntimeAutoloader;

$hostRoot = dirname(__DIR__, 3);
$loader = require $hostRoot.'/vendor/autoload.php';

// Production classes must use the same loader as an installed module.
ModuleRuntimeAutoloader::register('PaymentPlan', $hostRoot.'/Modules');

// The host no longer merges module autoload-dev entries into Composer.
$loader->addPsr4('Modules\\PaymentPlan\\Tests\\', __DIR__);
$loader->addPsr4('Modules\\PaymentPlan\\Database\\Factories\\', dirname(__DIR__).'/database/factories');
